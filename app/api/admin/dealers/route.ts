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
        { error: 'Failed to fetch dealers', details: error.message, code: error.code },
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
  } catch (error: any) {
    console.error('Error in dealers route:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error?.message || String(error) },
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

    // Check for exact match
    const { data: exactMatch } = await supabaseAdmin
      .from('dealers')
      .select('id, dealership_name')
      .eq('dealership_name', dealershipName)
      .single()

    if (exactMatch) {
      return NextResponse.json({
        error: 'A dealer with this exact name already exists',
        existingDealer: exactMatch
      }, { status: 409 })
    }

    // Check for similar names (fuzzy match)
    const { data: allDealers } = await supabaseAdmin
      .from('dealers')
      .select('id, dealership_name')
      .neq('clerk_org_id', ADMIN_ORG_ID)

    // Simple similarity check: normalize and compare
    const normalize = (str: string) => str.toLowerCase().replace(/[^a-z0-9]/g, '')
    const normalizedInput = normalize(dealershipName)

    const similarDealers = (allDealers || []).filter(dealer => {
      const normalizedExisting = normalize(dealer.dealership_name)

      // Check if one contains the other
      if (normalizedInput.includes(normalizedExisting) || normalizedExisting.includes(normalizedInput)) {
        return true
      }

      // Calculate Levenshtein-like similarity (simple version)
      const longer = normalizedInput.length > normalizedExisting.length ? normalizedInput : normalizedExisting
      const shorter = normalizedInput.length > normalizedExisting.length ? normalizedExisting : normalizedInput
      const editDistance = [...longer].filter((char, i) => shorter[i] !== char).length
      const similarity = 1 - editDistance / longer.length

      return similarity > 0.8 // 80% similar
    })

    if (similarDealers.length > 0) {
      return NextResponse.json({
        error: 'Similar dealer names found. Did you mean one of these?',
        suggestions: similarDealers.map(d => d.dealership_name),
        hint: 'If this is a new dealer, please use a more distinctive name.'
      }, { status: 409 })
    }

    // Step 1: Create or find the dealer user first
    let clerkUserId: string
    try {
      const existingUsers = await client.users.getUserList({ emailAddress: [userEmail] })

      if (existingUsers.data.length > 0) {
        // User exists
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
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
    }

    // Step 2: Create organization with the dealer user as creator
    let organization
    try {
      organization = await client.organizations.createOrganization({
        name: dealershipName,
        createdBy: clerkUserId, // Dealer user creates their own org
      })
    } catch (orgError) {
      console.error('Error creating organization:', orgError)
      return NextResponse.json({
        error: 'Failed to create organization',
        details: orgError instanceof Error ? orgError.message : String(orgError)
      }, { status: 500 })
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
  } catch (error: any) {
    console.error('Error in create dealer route:', error)
    return NextResponse.json({
      error: 'Internal server error',
      details: error?.message || String(error),
      stack: error?.stack
    }, { status: 500 })
  }
}
