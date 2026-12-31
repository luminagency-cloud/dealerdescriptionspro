import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/db/supabase'
import { getImpersonatedDealerId } from '@/lib/impersonation'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(req: NextRequest) {
  try {
    // Verify user is authenticated
    const { userId, orgId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { vehicleDetails, specialNotes } = await req.json()

    if (!vehicleDetails || !vehicleDetails.trim()) {
      return NextResponse.json({ error: 'Vehicle details are required' }, { status: 400 })
    }

    // Every description is a paid OpenAI call, so it needs a dealer to belong to, and that
    // dealer must be active. Admins can still view as an inactive dealer.
    const impersonatingDealerId = await getImpersonatedDealerId(userId)
    if (!impersonatingDealerId && !orgId) {
      return NextResponse.json({ error: 'Select your dealership first.' }, { status: 403 })
    }

    const { data: dealer, error: dealerError } = await supabaseAdmin
      .from('dealers')
      .select('id, status, closing_paragraph, description_length')
      .eq(impersonatingDealerId ? 'id' : 'clerk_org_id', (impersonatingDealerId || orgId)!)
      .maybeSingle()

    if (dealerError) {
      console.error('Error loading dealer:', dealerError)
      return NextResponse.json({ error: 'Failed to load your dealership. Please try again.' }, { status: 500 })
    }
    if (!dealer) {
      return NextResponse.json({ error: 'No dealership found for your account.' }, { status: 403 })
    }
    if (dealer.status !== 'active' && !impersonatingDealerId) {
      return NextResponse.json({ error: 'This dealership is not active. Please contact support.' }, { status: 403 })
    }

    const closingParagraph = dealer.closing_paragraph
    const descriptionLength = dealer.description_length || 4000

    // Fetch active master prompt from Supabase
    const { data: activePrompt, error: promptError } = await supabaseAdmin
      .from('prompts')
      .select('content')
      .eq('is_active', true)
      .single()

    if (promptError || !activePrompt) {
      console.error('Error fetching active prompt:', promptError)
      return NextResponse.json({ error: 'System configuration error' }, { status: 500 })
    }

    // Replace placeholders in system prompt
    let systemPrompt = activePrompt.content
    systemPrompt = systemPrompt.replace(/\{\{CLOSING_PARAGRAPH\}\}/g, closingParagraph)
    systemPrompt = systemPrompt.replace(/\{\{DESCRIPTION_LENGTH\}\}/g, descriptionLength.toString())

    // Build user prompt from form inputs
    let userPrompt = 'Vehicle details (pasted from listing):\n'
    userPrompt += vehicleDetails + '\n\n'

    if (specialNotes && specialNotes.trim()) {
      userPrompt += 'Special notes from dealer:\n'
      userPrompt += specialNotes + '\n\n'
    }

    userPrompt += `Write the full description now. Target length: ${descriptionLength} characters.`

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: userPrompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    })

    const description = completion.choices[0]?.message?.content || ''
    const tokensUsed = completion.usage?.total_tokens || 0

    // Save to usage_logs
    const inputData = `Vehicle Details: ${vehicleDetails.substring(0, 500)}${vehicleDetails.length > 500 ? '...' : ''}`
    const outputLength = description.split(/\s+/).length

    const { error: logError } = await supabaseAdmin.from('usage_logs').insert({
      clerk_user_id: userId,
      // An admin viewing as a dealer may have no organization selected.
      clerk_org_id: orgId || process.env.ADMIN_ORG_ID!,
      dealer_id: dealer.id,
      input_data: inputData,
      output_text: description,
      output_length: outputLength,
      tokens_used: tokensUsed,
    })
    if (logError) {
      console.error('Usage was not logged:', { userId, dealerId: dealer.id, tokensUsed, logError })
    }

    return NextResponse.json({
      description,
      tokensUsed,
    })
  } catch (error) {
    console.error('Error calling OpenAI API:', error)
    return NextResponse.json(
      { error: 'Failed to generate description' },
      { status: 500 }
    )
  }
}
