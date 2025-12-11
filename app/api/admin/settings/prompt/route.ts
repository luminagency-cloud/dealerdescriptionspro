import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/db/supabase'

// GET active prompt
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

    // Fetch active prompt
    const { data: prompt, error } = await supabaseAdmin
      .from('prompts')
      .select('*')
      .eq('is_active', true)
      .single()

    if (error) {
      console.error('Error fetching prompt:', error)
      return NextResponse.json({ error: 'Failed to fetch prompt' }, { status: 500 })
    }

    return NextResponse.json(prompt)
  } catch (error) {
    console.error('Error in prompt GET route:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT - Update active prompt
export async function PUT(req: NextRequest) {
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

    const { content } = await req.json()

    if (!content || !content.trim()) {
      return NextResponse.json({ error: 'Prompt content is required' }, { status: 400 })
    }

    // Try to update the active prompt
    let { data: prompt, error } = await supabaseAdmin
      .from('prompts')
      .update({
        content: content.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('is_active', true)
      .select()
      .single()

    // If no active prompt exists, create one
    if (error && error.code === 'PGRST116') {
      const { data: newPrompt, error: insertError } = await supabaseAdmin
        .from('prompts')
        .insert({
          name: 'Master Prompt',
          content: content.trim(),
          is_active: true,
        })
        .select()
        .single()

      if (insertError) {
        console.error('Error creating prompt:', insertError)
        return NextResponse.json({ error: 'Failed to create prompt' }, { status: 500 })
      }

      return NextResponse.json(newPrompt)
    }

    if (error) {
      console.error('Error updating prompt:', error)
      return NextResponse.json({ error: 'Failed to update prompt' }, { status: 500 })
    }

    return NextResponse.json(prompt)
  } catch (error) {
    console.error('Error in prompt PUT route:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
