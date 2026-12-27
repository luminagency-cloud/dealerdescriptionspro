import { clerkClient } from '@clerk/nextjs/server'
import { cookies } from 'next/headers'

/**
 * The dealer an admin is viewing as, or null.
 *
 * Anyone can send this cookie, so it only counts if the user is an admin right now.
 * Never read `impersonating_dealer_id` anywhere else.
 */
export async function getImpersonatedDealerId(userId: string): Promise<string | null> {
  const dealerId = (await cookies()).get('impersonating_dealer_id')?.value
  const adminOrgId = process.env.ADMIN_ORG_ID
  if (!dealerId || !adminOrgId) return null

  const clerk = await clerkClient()
  const { data } = await clerk.users.getOrganizationMembershipList({ userId, limit: 100 })
  return data.some((membership) => membership.organization.id === adminOrgId) ? dealerId : null
}
