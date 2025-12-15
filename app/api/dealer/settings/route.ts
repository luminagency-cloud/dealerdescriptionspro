import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/db/supabase'

export async function GET() {
  try {
    const { userId, orgId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!orgId) {
      return NextResponse.json({
        error: 'No organization found',
        details: 'User is not a member of any organization. Please contact admin.',
        userId
      }, { status: 400 })
    }

    // Fetch dealer settings
    const { data: dealer, error } = await supabaseAdmin
      .from('dealers')
      .select('dealership_name, language, closing_paragraph, description_length')
      .eq('clerk_org_id', orgId)
      .single()

    if (error) {
      console.error('Error fetching dealer settings:', error)
      return NextResponse.json({
        error: 'Failed to fetch settings',
        details: error.message,
        code: error.code,
        orgId
      }, { status: 500 })
    }

    if (!dealer) {
      return NextResponse.json({
        error: 'Dealer record not found',
        details: 'No dealer record exists for this organization in the database',
        orgId
      }, { status: 404 })
    }

    return NextResponse.json(dealer)
  } catch (error: any) {
    console.error('Error in dealer settings GET API:', error)
    return NextResponse.json({
      error: 'Internal server error',
      details: error?.message || String(error),
      stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined
    }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId, orgId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!orgId) {
      return NextResponse.json({
        error: 'Organization required',
        details: 'No organization ID found. User must be part of an organization.',
        userId
      }, { status: 400 })
    }

    const body = await req.json()
    const { dealership_name, language, closing_paragraph, description_length } = body

    // Update dealer settings in database
    const { data, error } = await supabaseAdmin
      .from('dealers')
      .update({
        dealership_name: dealership_name || '',
        language: language || 'en',
        closing_paragraph: closing_paragraph || '',
        description_length: description_length || 750,
        updated_at: new Date().toISOString(),
      })
      .eq('clerk_org_id', orgId)
      .select()
      .single()

    if (error) {
      console.error('Error saving dealer settings:', error)
      return NextResponse.json({
        error: 'Failed to save settings',
        details: error.message,
        code: error.code,
        orgId
      }, { status: 500 })
    }

    // Sync dealership name to Clerk organization (keeps them in sync)
    if (dealership_name) {
      try {
        const { clerkClient } = await import('@clerk/nextjs/server')
        const client = await clerkClient()
        await client.organizations.updateOrganization(orgId, {
          name: dealership_name
        })
        console.log('[SETTINGS] Synced org name to Clerk:', dealership_name)
      } catch (clerkError) {
        // Don't fail the request if Clerk update fails, just log it
        console.error('Error updating Clerk org name:', clerkError)
      }
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error('Error in dealer settings POST API:', error)
    return NextResponse.json({
      error: 'Internal server error',
      details: error?.message || String(error),
      stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined
    }, { status: 500 })
  }
}
