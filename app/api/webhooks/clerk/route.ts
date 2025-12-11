import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { Webhook } from 'svix'
import { supabaseAdmin } from '@/lib/db/supabase'

const webhookSecret = process.env.CLERK_WEBHOOK_SECRET || ''

export async function POST(req: NextRequest) {
  try {
    // Get the headers
    const headerPayload = await headers()
    const svix_id = headerPayload.get('svix-id')
    const svix_timestamp = headerPayload.get('svix-timestamp')
    const svix_signature = headerPayload.get('svix-signature')

    // If there are no headers, error out
    if (!svix_id || !svix_timestamp || !svix_signature) {
      return NextResponse.json({ error: 'Missing svix headers' }, { status: 400 })
    }

    // Get the body
    const payload = await req.json()
    const body = JSON.stringify(payload)

    // Verify the webhook signature
    const wh = new Webhook(webhookSecret)
    let evt: any

    try {
      evt = wh.verify(body, {
        'svix-id': svix_id,
        'svix-timestamp': svix_timestamp,
        'svix-signature': svix_signature,
      })
    } catch (err) {
      console.error('Error verifying webhook:', err)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    // Handle the webhook
    const eventType = evt.type
    console.log('Webhook event type:', eventType)

    if (eventType === 'organization.created') {
      const { id, name, created_by } = evt.data

      console.log('New organization created:', { id, name, created_by })

      // Check if this is the admin org - don't create a dealer record for it
      const ADMIN_ORG_ID = process.env.ADMIN_ORG_ID || ''
      if (id === ADMIN_ORG_ID) {
        console.log('Skipping dealer creation for admin org')
        return NextResponse.json({ success: true, message: 'Admin org, skipped' })
      }

      // Check if dealer already exists
      const { data: existingDealer } = await supabaseAdmin
        .from('dealers')
        .select('id')
        .eq('clerk_org_id', id)
        .single()

      if (existingDealer) {
        console.log('Dealer already exists for org:', id)
        return NextResponse.json({ success: true, message: 'Dealer already exists' })
      }

      // Create dealer record in Supabase
      const { data: dealer, error } = await supabaseAdmin
        .from('dealers')
        .insert({
          clerk_org_id: id,
          dealership_name: name,
          closing_paragraph: "Contact us today to schedule a test drive and experience this exceptional vehicle firsthand. Our knowledgeable sales team is ready to answer any questions and help you find your perfect match.",
          description_length: 750,
          language: 'en',
          status: 'active',
        })
        .select()
        .single()

      if (error) {
        console.error('Error creating dealer:', error)
        return NextResponse.json({ error: 'Failed to create dealer', details: error.message }, { status: 500 })
      }

      console.log('Dealer created successfully:', dealer)
      return NextResponse.json({ success: true, dealer })
    }

    // For other event types, just return success
    return NextResponse.json({ success: true, message: `Received ${eventType}` })
  } catch (error: any) {
    console.error('Error processing webhook:', error)
    return NextResponse.json({
      error: 'Internal server error',
      details: error?.message || String(error)
    }, { status: 500 })
  }
}
