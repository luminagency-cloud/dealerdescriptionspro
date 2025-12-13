import { NextRequest, NextResponse } from 'next/server'
import { auth, clerkClient } from '@clerk/nextjs/server'
import { ensureDealerExists } from '@/lib/sync-dealer'

/**
 * POST /api/sync-dealer
 *
 * Ensures the current user's organization has a dealer record.
 * This is called on page loads when dealer record might be missing.
 *
 * This acts as a fallback when webhooks fail or are delayed.
 */
export async function POST(req: NextRequest) {
  try {
    const { userId, orgId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!orgId) {
      return NextResponse.json(
        {
          error: 'No organization',
          message: 'You must be part of an organization to use this application.',
          action: 'redirect_to_onboarding',
        },
        { status: 400 }
      )
    }

    // Get org name from Clerk
    const clerk = await clerkClient()
    let orgName = 'Unknown Dealership'

    try {
      const organization = await clerk.organizations.getOrganization({
        organizationId: orgId,
      })
      orgName = organization.name
    } catch (clerkError) {
      console.error('Error fetching org from Clerk:', clerkError)
      // Continue with fallback name
    }

    // Ensure dealer exists
    const result = await ensureDealerExists(orgId, orgName)

    if (!result.success) {
      return NextResponse.json(
        {
          error: 'Sync failed',
          message: result.error || 'Failed to sync dealer record',
          details: result.error,
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      dealerExists: result.dealerExists,
      dealerCreated: result.dealerCreated,
      dealer: result.dealer,
      message: result.dealerCreated
        ? 'Dealer record created successfully'
        : 'Dealer record already exists',
    })
  } catch (error: any) {
    console.error('Error in sync-dealer API:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error?.message || String(error),
        stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined,
      },
      { status: 500 }
    )
  }
}
