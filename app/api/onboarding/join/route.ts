import { NextRequest, NextResponse } from 'next/server'
import { auth, clerkClient } from '@clerk/nextjs/server'

// POST - Join existing organization
export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { orgId } = await req.json()

    if (!orgId) {
      return NextResponse.json({ error: 'Organization ID is required' }, { status: 400 })
    }

    // Add user to the organization
    const clerk = await clerkClient()
    await clerk.organizations.createOrganizationMembership({
      organizationId: orgId,
      userId: userId,
      role: 'org:member', // Standard user role
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error joining organization:', error)

    // Handle specific Clerk errors
    if (error.status === 422) {
      return NextResponse.json(
        { error: 'You are already a member of this organization' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      error: 'Failed to join organization',
      details: error?.message || String(error),
      stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined
    }, { status: 500 })
  }
}
