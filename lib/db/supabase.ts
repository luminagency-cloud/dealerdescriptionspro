import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Client for use in browser/client components
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Server client with service role for admin operations
// Only use this in API routes or server components
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
)

// Database types for TypeScript
export type Database = {
  public: {
    Tables: {
      dealers: {
        Row: {
          id: string
          clerk_user_id: string
          name: string
          email: string
          settings: DealerSettings
          created_at: string
          updated_at: string
          status: 'active' | 'inactive'
        }
        Insert: Omit<Database['public']['Tables']['dealers']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['dealers']['Insert']>
      }
      generations: {
        Row: {
          id: string
          dealer_id: string
          vehicle_data: VehicleData
          generated_description: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['generations']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['generations']['Insert']>
      }
      usage_logs: {
        Row: {
          id: string
          dealer_id: string
          action: string
          details: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['usage_logs']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['usage_logs']['Insert']>
      }
    }
  }
}

export interface DealerSettings {
  tone: 'professional' | 'enthusiastic' | 'luxury' | 'casual'
  lengthPreference: 'short' | 'medium' | 'long'
  includeFeatures: boolean
  includePricing: boolean
  emphasizeCondition: boolean
  customKeywords: string
  brandVoice: string
}

export interface VehicleData {
  year: string
  make: string
  model: string
  trim?: string
  mileage?: string
  color?: string
  condition: string
  features?: string
  price?: string
  additionalNotes?: string
}
