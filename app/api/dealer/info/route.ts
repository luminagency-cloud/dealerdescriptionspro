import { NextResponse } from 'next/server'
import { auth, clerkClient } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/db/supabase'

export async function GET() {
  try {
    const { userId, orgId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!orgId) {
      // Return default values if no org
      return NextResponse.json({
        dealership_name: 'DealerDescriptionsPro',
        logo_url: null,
      })
    }

    // Fetch organization from Clerk to get logo
    const clerk = await clerkClient()
    const organization = await clerk.organizations.getOrganization({
      organizationId: orgId,
    })

    // Fetch dealer name from database (or use org name as fallback)
    const { data: dealer } = await supabaseAdmin
      .from('dealers')
      .select('dealership_name')
      .eq('clerk_org_id', orgId)
      .single()

    return NextResponse.json({
      dealership_name: dealer?.dealership_name || organization.name,
      logo_url: organization.imageUrl || null,
    })
  } catch (error) {
    console.error('Error in dealer info API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
