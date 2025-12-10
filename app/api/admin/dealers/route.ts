import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/db/supabase'

// GET all dealers
export async function GET(req: NextRequest) {
  try {
    const { userId, orgId } = auth()

    // Check if user is authenticated and in admin org
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const ADMIN_ORG_ID = process.env.ADMIN_ORG_ID || ''
    if (!orgId || orgId !== ADMIN_ORG_ID) {
      return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 401 })
    }

    // Fetch all dealers
    const { data: dealers, error } = await supabaseAdmin
      .from('dealers')
      .select(`
        id,
        clerk_org_id,
        name,
        dealership_name,
        description_length,
        status,
        created_at
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching dealers:', error)
      return NextResponse.json(
        { error: 'Failed to fetch dealers' },
        { status: 500 }
      )
    }

    // Get generation counts for each dealer
    const dealersWithCounts = await Promise.all(
      (dealers || []).map(async (dealer) => {
        const { count } = await supabaseAdmin
          .from('usage_logs')
          .select('*', { count: 'exact', head: true })
          .eq('dealer_id', dealer.id)

        return {
          ...dealer,
          generation_count: count || 0,
        }
      })
    )

    return NextResponse.json(dealersWithCounts)
  } catch (error) {
    console.error('Error in dealers route:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Create new dealer
export async function POST(req: NextRequest) {
  try {
    const { userId, orgId } = auth()

    // Check if user is authenticated and in admin org
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const ADMIN_ORG_ID = process.env.ADMIN_ORG_ID || ''
    if (!orgId || orgId !== ADMIN_ORG_ID) {
      return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 401 })
    }

    const { clerkUserId, name, email, settings } = await req.json()

    const { data: dealer, error } = await supabaseAdmin
      .from('dealers')
      .insert({
        clerk_user_id: clerkUserId,
        name,
        email,
        settings: settings || {
          tone: 'professional',
          lengthPreference: 'medium',
          includeFeatures: true,
          includePricing: true,
          emphasizeCondition: true,
          customKeywords: '',
          brandVoice: '',
        },
        status: 'active',
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating dealer:', error)
      return NextResponse.json(
        { error: 'Failed to create dealer' },
        { status: 500 }
      )
    }

    // Log the action
    await supabaseAdmin.from('usage_logs').insert({
      dealer_id: dealer.id,
      action: 'Dealer Created',
      details: `Admin created dealer: ${name}`,
    })

    return NextResponse.json(dealer)
  } catch (error) {
    console.error('Error in create dealer route:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
