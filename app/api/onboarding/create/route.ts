import { NextRequest, NextResponse } from 'next/server'
import { auth, clerkClient } from '@clerk/nextjs/server'

// POST - Create new organization (webhook will create dealer record)
export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { dealershipName } = await req.json()

    if (!dealershipName || dealershipName.trim() === '') {
      return NextResponse.json({ error: 'Dealership name is required' }, { status: 400 })
    }

    // Create organization in Clerk
    const clerk = await clerkClient()
    const organization = await clerk.organizations.createOrganization({
      name: dealershipName,
      createdBy: userId,
    })

    console.log('[ONBOARDING] Created organization:', organization.id, dealershipName)

    // Note: createdBy automatically adds the user as a member
    // Webhook will create the dealer record in the database

    return NextResponse.json({ 
      success: true, 
      organization,
      message: 'Organization created. Dealer record will be synced automatically.'
    })
  } catch (error: any) {
    console.error('Error in create dealership route:', error)
    return NextResponse.json({
      error: 'Internal server error',
      details: error?.message || String(error),
      stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined
    }, { status: 500 })
  }
}
