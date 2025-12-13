/**
 * Dealer Sync Utility
 *
 * Ensures that every Clerk organization has a corresponding dealer record in Supabase.
 * This is the fallback mechanism when webhooks fail or are delayed.
 *
 * RULES:
 * 1. All Clerk orgs (except admin) must have a dealer record
 * 2. All users must belong to an org/dealer
 */

import { supabaseAdmin } from '@/lib/db/supabase'

const ADMIN_ORG_ID = process.env.ADMIN_ORG_ID || process.env.NEXT_PUBLIC_ADMIN_ORG_ID || ''

export interface DealerSyncResult {
  success: boolean
  dealerExists: boolean
  dealerCreated: boolean
  error?: string
  dealer?: any
}

/**
 * Ensures a dealer record exists for the given Clerk organization.
 * If not, creates one with default settings.
 *
 * @param orgId - Clerk organization ID
 * @param orgName - Organization name from Clerk
 * @returns DealerSyncResult with status and dealer data
 */
export async function ensureDealerExists(
  orgId: string,
  orgName: string
): Promise<DealerSyncResult> {
  try {
    // Skip admin org
    if (orgId === ADMIN_ORG_ID) {
      return {
        success: true,
        dealerExists: false,
        dealerCreated: false,
        error: 'Admin org - skipped',
      }
    }

    // Check if dealer already exists
    const { data: existingDealer, error: checkError } = await supabaseAdmin
      .from('dealers')
      .select('*')
      .eq('clerk_org_id', orgId)
      .single()

    if (checkError && checkError.code !== 'PGRST116') {
      // PGRST116 = no rows returned, which is fine
      console.error('Error checking for existing dealer:', checkError)
      return {
        success: false,
        dealerExists: false,
        dealerCreated: false,
        error: `Database check failed: ${checkError.message}`,
      }
    }

    if (existingDealer) {
      // Dealer exists - all good
      return {
        success: true,
        dealerExists: true,
        dealerCreated: false,
        dealer: existingDealer,
      }
    }

    // Dealer doesn't exist - create it
    console.log(`[SYNC] Creating missing dealer record for org: ${orgId} (${orgName})`)

    const { data: newDealer, error: createError } = await supabaseAdmin
      .from('dealers')
      .insert({
        clerk_org_id: orgId,
        dealership_name: orgName,
        closing_paragraph:
          'Contact us today to schedule a test drive and experience this exceptional vehicle firsthand. Our knowledgeable sales team is ready to answer any questions and help you find your perfect match.',
        description_length: 750,
        language: 'en',
        status: 'active',
      })
      .select()
      .single()

    if (createError) {
      console.error('Error creating dealer record:', createError)
      return {
        success: false,
        dealerExists: false,
        dealerCreated: false,
        error: `Failed to create dealer: ${createError.message}`,
      }
    }

    console.log(`[SYNC] Successfully created dealer record:`, newDealer)

    return {
      success: true,
      dealerExists: false,
      dealerCreated: true,
      dealer: newDealer,
    }
  } catch (error) {
    console.error('Unexpected error in ensureDealerExists:', error)
    return {
      success: false,
      dealerExists: false,
      dealerCreated: false,
      error: error instanceof Error ? error.message : String(error),
    }
  }
}

/**
 * Verifies that the current user has a valid org with a dealer record.
 * Used in middleware and page loads.
 *
 * @param userId - Clerk user ID
 * @param orgId - Clerk organization ID (currently active)
 * @param orgName - Organization name from Clerk
 * @returns DealerSyncResult
 */
export async function verifyUserDealerSync(
  userId: string | null,
  orgId: string | null,
  orgName?: string
): Promise<DealerSyncResult> {
  // User must be authenticated
  if (!userId) {
    return {
      success: false,
      dealerExists: false,
      dealerCreated: false,
      error: 'User not authenticated',
    }
  }

  // User must have an active organization
  if (!orgId) {
    return {
      success: false,
      dealerExists: false,
      dealerCreated: false,
      error: 'User not in any organization',
    }
  }

  // Ensure dealer exists for this org
  return ensureDealerExists(orgId, orgName || 'Unknown Dealership')
}

/**
 * Cleanup orphaned dealer records (orgs that no longer exist in Clerk).
 * This should be run periodically by admins or a cron job.
 *
 * @param clerkClient - Clerk client instance
 * @returns Number of orphaned records found
 */
export async function cleanupOrphanedDealers(clerkClient: any): Promise<number> {
  try {
    // Get all dealer records
    const { data: dealers, error } = await supabaseAdmin
      .from('dealers')
      .select('id, clerk_org_id, dealership_name')

    if (error) {
      console.error('Error fetching dealers for cleanup:', error)
      return 0
    }

    let orphanedCount = 0

    // Check each dealer's org still exists in Clerk
    for (const dealer of dealers || []) {
      try {
        await clerkClient.organizations.getOrganization({
          organizationId: dealer.clerk_org_id,
        })
      } catch (clerkError: any) {
        if (clerkError.status === 404) {
          // Org doesn't exist - mark dealer as inactive
          console.log(`[CLEANUP] Org ${dealer.clerk_org_id} not found, marking dealer as inactive`)

          await supabaseAdmin
            .from('dealers')
            .update({ status: 'inactive' })
            .eq('id', dealer.id)

          orphanedCount++
        }
      }
    }

    return orphanedCount
  } catch (error) {
    console.error('Error in cleanupOrphanedDealers:', error)
    return 0
  }
}
