import { NextRequest, NextResponse } from 'next/server'
import { auth, clerkClient } from '@clerk/nextjs/server'

// POST - Join existing organization
export async function POST(req: NextRequest) {
  try {
    const { userId } = auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { orgId } = await req.json()

    if (!orgId) {
      return NextResponse.json({ error: 'Organization ID is required' }, { status: 400 })
    }

    // Add user to the organization
    // Note: This creates a membership but might need admin approval depending on Clerk settings
    const clerk = await clerkClient()
    await clerk.organizations.createOrganizationMembership({
      organizationId: orgId,
      userId: userId,
      role: 'basic_member', // Standard user role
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

    return NextResponse.json({ error: 'Failed to join organization' }, { status: 500 })
  }
}
