import { NextRequest, NextResponse } from 'next/server'
import { auth, clerkClient } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/db/supabase'

// POST - Create new organization and dealer record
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

    // CHECK FOR DUPLICATE DEALERSHIP NAME FIRST (before creating Clerk org)
    const { data: existingDealer } = await supabaseAdmin
      .from('dealers')
      .select('id, dealership_name')
      .eq('dealership_name', dealershipName)
      .single()

    if (existingDealer) {
      return NextResponse.json({
        error: 'A dealership with this name already exists',
        details: `"${dealershipName}" is already in use. Please choose a different name.`
      }, { status: 409 })
    }

    // Create organization in Clerk (only if name is unique)
    const clerk = await clerkClient()
    const organization = await clerk.organizations.createOrganization({
      name: dealershipName,
      createdBy: userId,
    })

    console.log('[ONBOARDING] Created organization:', organization.id, dealershipName)

    // Create dealer record in database immediately
    const { data: dealer, error: dbError } = await supabaseAdmin
      .from('dealers')
      .insert({
        clerk_org_id: organization.id,
        dealership_name: dealershipName,
        closing_paragraph: "Contact us today to schedule a test drive and experience this exceptional vehicle firsthand. Our knowledgeable sales team is ready to answer any questions and help you find your perfect match.",
        description_length: 650,
        language: 'en',
        status: 'active',
      })
      .select()
      .single()

    if (dbError) {
      console.error('Error creating dealer record:', dbError)
      
      // Try to clean up the Clerk org if DB insert fails
      try {
        await clerk.organizations.deleteOrganization(organization.id)
        console.log('[ONBOARDING] Cleaned up Clerk org after DB error')
      } catch (cleanupError) {
        console.error('Failed to cleanup Clerk org:', cleanupError)
      }
      
      return NextResponse.json({ 
        error: 'Failed to create dealer record',
        details: dbError.message,
        code: dbError.code
      }, { status: 500 })
    }

    console.log('[ONBOARDING] Created dealer record:', dealer.id)

    return NextResponse.json({ 
      success: true, 
      organization,
      dealer,
      message: 'Organization and dealer created successfully.'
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
