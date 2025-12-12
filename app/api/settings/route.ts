import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { supabase } from '@/lib/db/supabase'

// GET dealer settings
export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: dealer, error } = await supabase
      .from('dealers')
      .select('settings')
      .eq('clerk_user_id', userId)
      .single()

    if (error || !dealer) {
      return NextResponse.json(
        { error: 'Dealer not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(dealer.settings)
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST/UPDATE dealer settings
export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const settings = await req.json()

    // Update dealer settings
    const { data: dealer, error: updateError } = await supabase
      .from('dealers')
      .update({ settings })
      .eq('clerk_user_id', userId)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating settings:', updateError)
      return NextResponse.json(
        { error: 'Failed to update settings' },
        { status: 500 }
      )
    }

    // Log the action
    await supabase.from('usage_logs').insert({
      dealer_id: dealer.id,
      action: 'Updated Settings',
      details: `Changed settings: ${JSON.stringify(settings)}`,
    })

    return NextResponse.json({ success: true, settings: dealer.settings })
  } catch (error) {
    console.error('Error in settings route:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
