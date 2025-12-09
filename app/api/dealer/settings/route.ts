import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/db/supabase'

export async function GET() {
  try {
    const { userId, orgId } = auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!orgId) {
      // Return default values if no org
      return NextResponse.json({
        dealership_name: '',
        language: 'en',
        closing_paragraph: "This vehicle is available at our dealership, where we're committed to providing quality pre-owned vehicles and straightforward pricing. Contact us today to schedule a test drive or learn more about our current inventory.",
        description_length: 750,
      })
    }

    // Fetch or create dealer settings
    const { data: dealer, error } = await supabaseAdmin
      .from('dealers')
      .select('dealership_name, language, closing_paragraph, description_length')
      .eq('clerk_org_id', orgId)
      .single()

    if (error && error.code === 'PGRST116') {
      // Dealer doesn't exist, create one
      const { data: newDealer, error: createError } = await supabaseAdmin
        .from('dealers')
        .insert({
          clerk_org_id: orgId,
          name: 'New Dealer',
          dealership_name: '',
          language: 'en',
          closing_paragraph: "This vehicle is available at our dealership, where we're committed to providing quality pre-owned vehicles and straightforward pricing. Contact us today to schedule a test drive or learn more about our current inventory.",
          description_length: 750,
        })
        .select('dealership_name, language, closing_paragraph, description_length')
        .single()

      if (createError) {
        console.error('Error creating dealer:', createError)
        return NextResponse.json({ error: 'Failed to create dealer' }, { status: 500 })
      }

      return NextResponse.json(newDealer)
    }

    if (error) {
      console.error('Error fetching dealer settings:', error)
      return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
    }

    return NextResponse.json(dealer)
  } catch (error) {
    console.error('Error in dealer settings GET API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId, orgId } = auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!orgId) {
      return NextResponse.json({ error: 'Organization required' }, { status: 400 })
    }

    const body = await req.json()
    const { dealership_name, language, closing_paragraph, description_length } = body

    // Update or insert dealer settings
    const { data, error } = await supabaseAdmin
      .from('dealers')
      .upsert(
        {
          clerk_org_id: orgId,
          name: dealership_name || 'Dealer',
          dealership_name: dealership_name || '',
          language: language || 'en',
          closing_paragraph: closing_paragraph || '',
          description_length: description_length || 750,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'clerk_org_id',
        }
      )
      .select()
      .single()

    if (error) {
      console.error('Error saving dealer settings:', error)
      return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Error in dealer settings POST API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
