import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { cookies } from 'next/headers'

// POST - Start impersonating a dealer
export async function POST(req: NextRequest) {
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

    const { dealerId, dealershipName } = await req.json()

    if (!dealerId || !dealershipName) {
      return NextResponse.json({ error: 'Missing dealer information' }, { status: 400 })
    }

    // Set impersonation cookie
    const cookieStore = await cookies()
    cookieStore.set('impersonating_dealer_id', dealerId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 hours
    })
    cookieStore.set('impersonating_dealer_name', dealershipName, {
      httpOnly: false, // Need to read in client
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error starting impersonation:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE - Stop impersonating
export async function DELETE(req: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Clear impersonation cookies
    const cookieStore = await cookies()
    cookieStore.delete('impersonating_dealer_id')
    cookieStore.delete('impersonating_dealer_name')

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error stopping impersonation:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
