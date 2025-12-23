import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/db/supabase'

// PATCH - Update dealer
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is admin
    const ADMIN_ORG_ID = process.env.ADMIN_ORG_ID || ''
    const { clerkClient } = await import('@clerk/nextjs/server')
    const client = await clerkClient()
    const orgList = await client.users.getOrganizationMembershipList({ userId })

    const isAdmin = orgList.data.some(membership => membership.organization.id === ADMIN_ORG_ID)
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 401 })
    }

    const { id: dealerId } = await params
    const updates = await req.json()

    // Update dealer in database
    const { data: dealer, error } = await supabaseAdmin
      .from('dealers')
      .update(updates)
      .eq('id', dealerId)
      .select()
      .single()

    if (error) {
      console.error('Error updating dealer:', error)
      return NextResponse.json({ error: 'Failed to update dealer' }, { status: 500 })
    }

    return NextResponse.json(dealer)
  } catch (error) {
    console.error('Error in dealer update route:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
