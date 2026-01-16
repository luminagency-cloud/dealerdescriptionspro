import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/db/supabase'
import { cookies } from 'next/headers'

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

    // Check if admin is impersonating a dealer
    const cookieStore = await cookies()
    const impersonatingDealerId = cookieStore.get('impersonating_dealer_id')?.value

    console.log('[CHAT API] Impersonating dealer ID:', impersonatingDealerId)
    console.log('[CHAT API] User orgId:', orgId)

    // Fetch dealer settings (closing paragraph & length)
    let closingParagraph = 'This vehicle is available at our dealership, where we\'re committed to providing quality pre-owned vehicles and straightforward pricing. Contact us today to schedule a test drive or learn more about our current inventory.'
    let descriptionLength = 4000
    let dealerId = null

    if (impersonatingDealerId) {
      // Use impersonated dealer's settings
      const { data: dealer } = await supabaseAdmin
        .from('dealers')
        .select('id, closing_paragraph, description_length')
        .eq('id', impersonatingDealerId)
        .single()

      console.log('[CHAT API] Impersonated dealer found:', dealer)
      if (dealer) {
        dealerId = dealer.id
        closingParagraph = dealer.closing_paragraph || closingParagraph
        descriptionLength = dealer.description_length || 4000
        console.log('[CHAT API] Using impersonated dealer settings:', { closingParagraph, descriptionLength })
      }
    } else if (orgId) {
      // Use user's org dealer settings
      const { data: dealer } = await supabaseAdmin
        .from('dealers')
        .select('id, closing_paragraph, description_length')
        .eq('clerk_org_id', orgId)
        .single()

      if (dealer) {
        dealerId = dealer.id
        closingParagraph = dealer.closing_paragraph
        descriptionLength = dealer.description_length
      }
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

    await supabaseAdmin.from('usage_logs').insert({
      clerk_user_id: userId,
      clerk_org_id: orgId,
      dealer_id: dealerId,
      input_data: inputData,
      output_text: description,
      output_length: outputLength,
      tokens_used: tokensUsed,
    })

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
