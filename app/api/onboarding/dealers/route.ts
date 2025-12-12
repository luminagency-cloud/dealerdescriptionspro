import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/db/supabase'

// GET all existing dealers for onboarding dropdown
export async function GET() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch all active dealers with actual names
    const { data: dealers, error } = await supabaseAdmin
      .from('dealers')
      .select('id, clerk_org_id, dealership_name')
      .eq('status', 'active')
      .order('dealership_name', { ascending: true })

    if (error) {
      console.error('Error fetching dealers for onboarding:', error)
      return NextResponse.json({ error: 'Failed to load dealers' }, { status: 500 })
    }

    // Filter out dealers without names (shouldn't happen, but just in case)
    const validDealers = (dealers || []).filter(d => d.dealership_name && d.dealership_name.trim() !== '')

    return NextResponse.json(validDealers)
  } catch (error) {
    console.error('Error in onboarding dealers route:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
