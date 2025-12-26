import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'

/**
 * POST /api/admin/sync-dealers
 *
 * Syncs all Clerk organizations to Supabase dealers table
 * Creates missing dealer records for organizations created directly in Clerk
 */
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

    const isAdmin = orgList.data.some(
      (membership) => membership.organization.id === ADMIN_ORG_ID
    )

    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 401 }
      )
    }

    // Get all organizations from Clerk
    const { data: organizations } = await client.organizations.getOrganizationList({
      limit: 100,
    })

    // Get all existing dealers from Supabase
    const { supabaseAdmin } = await import('@/lib/db/supabase')
    const { data: existingDealers, error: fetchError } = await supabaseAdmin
      .from('dealers')
      .select('clerk_org_id, dealership_name')

    if (fetchError) {
      return NextResponse.json(
        {
          error: 'Database error',
          message: 'Failed to fetch existing dealers',
          details: fetchError.message,
        },
        { status: 500 }
      )
    }

    const existingOrgIds = new Set(existingDealers?.map((d) => d.clerk_org_id) || [])

    let created = 0
    let skipped = 0
    const createdDealers = []

    for (const org of organizations) {
      // Skip admin org
      if (org.id === ADMIN_ORG_ID) {
        skipped++
        continue
      }

      // Skip if dealer already exists
      if (existingOrgIds.has(org.id)) {
        skipped++
        continue
      }

      // Create missing dealer record
      const { data: newDealer, error: createError } = await supabaseAdmin
        .from('dealers')
        .insert({
          clerk_org_id: org.id,
          dealership_name: org.name,
          closing_paragraph:
            'Contact us today to schedule a test drive and experience this exceptional vehicle firsthand. Our knowledgeable sales team is ready to answer any questions and help you find your perfect match.',
          description_length: 750,
          language: 'en',
          status: 'active',
        })
        .select()
        .single()

      if (createError) {
        console.error(`Error creating dealer for ${org.name}:`, createError)
        continue
      }

      createdDealers.push({
        id: newDealer.id,
        name: org.name,
        clerkOrgId: org.id,
      })
      created++
    }

    return NextResponse.json({
      success: true,
      message: `Sync complete: ${created} dealer(s) created, ${skipped} skipped`,
      stats: {
        totalOrgs: organizations.length,
        created,
        skipped,
        createdDealers,
      },
    })
  } catch (error: any) {
    console.error('Error in sync-dealers API:', error)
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
