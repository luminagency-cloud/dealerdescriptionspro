import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/db/supabase'

// GET all dealers
export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth()

    // Check if user is authenticated
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is in admin org (check all memberships, not just active org)
    const ADMIN_ORG_ID = process.env.ADMIN_ORG_ID || ''
    const { clerkClient } = await import('@clerk/nextjs/server')
    const client = await clerkClient()
    const orgList = await client.users.getOrganizationMembershipList({ userId })

    const isAdmin = orgList.data.some(membership => membership.organization.id === ADMIN_ORG_ID)
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 401 })
    }

    // Fetch all dealers (excluding SynergyMedia admin org)
    const { data: dealers, error } = await supabaseAdmin
      .from('dealers')
      .select(`
        id,
        clerk_org_id,
        dealership_name,
        description_length,
        closing_paragraph,
        status,
        created_at
      `)
      .neq('clerk_org_id', ADMIN_ORG_ID)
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

// POST - Create new dealer (admin only)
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

    const { dealershipName, userEmail, userName } = await req.json()

    if (!dealershipName || !userEmail) {
      return NextResponse.json({ error: 'Dealership name and user email are required' }, { status: 400 })
    }

    // Create organization in Clerk
    const organization = await client.organizations.createOrganization({
      name: dealershipName,
      createdBy: userId, // Admin creates it
    })

    // Create user in Clerk if email doesn't exist
    let clerkUserId: string
    try {
      const existingUsers = await client.users.getUserList({ emailAddress: [userEmail] })

      if (existingUsers.data.length > 0) {
        // User exists, just add them to org
        clerkUserId = existingUsers.data[0].id
      } else {
        // Create new user
        const newUser = await client.users.createUser({
          emailAddress: [userEmail],
          firstName: userName || dealershipName.split(' ')[0],
        })
        clerkUserId = newUser.id
      }
    } catch (userError) {
      console.error('Error creating/finding user:', userError)
      // Clean up org if user creation fails
      await client.organizations.deleteOrganization(organization.id)
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
    }

    // Add user to organization as admin
    await client.organizations.createOrganizationMembership({
      organizationId: organization.id,
      userId: clerkUserId,
      role: 'org:admin',
    })

    // Create dealer record in database
    const { data: dealer, error: dbError } = await supabaseAdmin
      .from('dealers')
      .insert({
        clerk_org_id: organization.id,
        dealership_name: dealershipName,
        closing_paragraph: "Contact us today to schedule a test drive and experience this exceptional vehicle firsthand. Our knowledgeable sales team is ready to answer any questions and help you find your perfect match.",
        description_length: 750,
        status: 'active',
      })
      .select()
      .single()

    if (dbError) {
      console.error('Error creating dealer record:', dbError)
      // Clean up Clerk org if DB insert fails
      await client.organizations.deleteOrganization(organization.id)
      return NextResponse.json({ error: 'Failed to create dealer record' }, { status: 500 })
    }

    return NextResponse.json({ dealer, organization, userId: clerkUserId })
  } catch (error) {
    console.error('Error in create dealer route:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
