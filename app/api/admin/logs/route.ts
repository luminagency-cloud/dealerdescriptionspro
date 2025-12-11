import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/db/supabase'

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is admin (member of SynergyMedia org)
    const ADMIN_ORG_ID = process.env.ADMIN_ORG_ID || ''
    const { clerkClient } = await import('@clerk/nextjs/server')
    const client = await clerkClient()
    const orgList = await client.users.getOrganizationMembershipList({ userId })

    const isAdmin = orgList.data.some(membership => membership.organization.id === ADMIN_ORG_ID)
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 401 })
    }

    // Get query parameters for filtering
    const { searchParams } = new URL(req.url)
    const limit = parseInt(searchParams.get('limit') || '100')
    const dealerId = searchParams.get('dealerId')

    let query = supabaseAdmin
      .from('usage_logs')
      .select(`
        *,
        dealer:dealers(dealership_name)
      `)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (dealerId) {
      query = query.eq('dealer_id', dealerId)
    }

    const { data: logs, error } = await query

    if (error) {
      console.error('Error fetching logs:', error)
      return NextResponse.json(
        { error: 'Failed to fetch logs', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json(logs || [])
  } catch (error) {
    console.error('Error in logs route:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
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

    // Delete all logs
    const { error } = await supabaseAdmin
      .from('usage_logs')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000') // Delete all rows

    if (error) {
      console.error('Error deleting logs:', error)
      return NextResponse.json(
        { error: 'Failed to delete logs', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, message: 'All logs deleted' })
  } catch (error) {
    console.error('Error in delete logs route:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
