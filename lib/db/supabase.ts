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

// Database types for TypeScript - UPDATED to match actual schema
export type Database = {
  public: {
    Tables: {
      dealers: {
        Row: {
          id: string
          clerk_org_id: string
          dealership_name: string
          closing_paragraph: string
          description_length: number
          created_at: string
          updated_at: string
          logo_url: string
          language: 'en' | 'es' | 'fr' | 'de'
          status: 'active' | 'inactive' | 'suspended'
        }
        Insert: {
          id?: string
          clerk_org_id: string
          dealership_name: string
          closing_paragraph?: string
          description_length?: number
          created_at?: string
          updated_at?: string
          logo_url?: string
          language?: 'en' | 'es' | 'fr' | 'de'
          status?: 'active' | 'inactive' | 'suspended'
        }
        Update: {
          id?: string
          clerk_org_id?: string
          dealership_name?: string
          closing_paragraph?: string
          description_length?: number
          created_at?: string
          updated_at?: string
          logo_url?: string
          language?: 'en' | 'es' | 'fr' | 'de'
          status?: 'active' | 'inactive' | 'suspended'
        }
      }
      prompts: {
        Row: {
          id: string
          name: string
          content: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          content: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          content?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      usage_logs: {
        Row: {
          id: string
          clerk_user_id: string
          clerk_org_id: string
          dealer_id: string | null
          input_data: string | null
          output_text: string | null
          output_length: number | null
          tokens_used: number | null
          created_at: string
        }
        Insert: {
          id?: string
          clerk_user_id: string
          clerk_org_id: string
          dealer_id?: string | null
          input_data?: string | null
          output_text?: string | null
          output_length?: number | null
          tokens_used?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          clerk_user_id?: string
          clerk_org_id?: string
          dealer_id?: string | null
          input_data?: string | null
          output_text?: string | null
          output_length?: number | null
          tokens_used?: number | null
          created_at?: string
        }
      }
    }
  }
}

// Type exports for convenience
export type Dealer = Database['public']['Tables']['dealers']['Row']
export type DealerInsert = Database['public']['Tables']['dealers']['Insert']
export type DealerUpdate = Database['public']['Tables']['dealers']['Update']

export type Prompt = Database['public']['Tables']['prompts']['Row']
export type PromptInsert = Database['public']['Tables']['prompts']['Insert']
export type PromptUpdate = Database['public']['Tables']['prompts']['Update']

export type UsageLog = Database['public']['Tables']['usage_logs']['Row']
export type UsageLogInsert = Database['public']['Tables']['usage_logs']['Insert']
export type UsageLogUpdate = Database['public']['Tables']['usage_logs']['Update']
