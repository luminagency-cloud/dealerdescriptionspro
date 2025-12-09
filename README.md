# DealerDescriptionsPro

AI-powered vehicle description generator for auto dealerships. Transform your inventory data into compelling, sales-driven descriptions in seconds.

## Tech Stack

- **Framework**: Next.js 14 (App Router) with TypeScript
- **Authentication**: Clerk (Organizations for multi-tenancy)
- **Database**: Supabase (PostgreSQL)
- **AI**: OpenAI GPT-4
- **Styling**: Tailwind CSS
- **Hosting**: Vercel

## Features

- AI-generated vehicle descriptions using OpenAI
- Multi-tenant architecture using Clerk Organizations
- Dealership branding (custom logo and name)
- Customizable description settings per dealership
- Admin panel for dealer management and monitoring
- Usage tracking and analytics
- Clean, organized route structure (`/u/*` for users, `/a/*` for admin)

## Project Structure

```
DealerDescriptionsPro/
├── app/
│   ├── layout.tsx                          # Root layout with Clerk
│   ├── page.tsx                            # Landing page (auto-redirects)
│   │
│   ├── u/                                  # USER ROUTES
│   │   ├── generate/
│   │   │   └── page.tsx                    # Generate descriptions
│   │   └── settings/
│   │       └── page.tsx                    # Dealership settings & branding
│   │
│   ├── a/                                  # ADMIN ROUTES
│   │   ├── dealers/
│   │   │   └── page.tsx                    # Dealer management
│   │   └── settings/
│   │       └── page.tsx                    # Admin settings
│   │
│   └── api/
│       ├── chat/
│       │   └── route.ts                    # OpenAI integration
│       ├── dealer/
│       │   ├── info/
│       │   │   └── route.ts                # Get dealer branding
│       │   └── settings/
│       │       └── route.ts                # Get/update dealer settings
│       └── admin/
│           └── dealers/
│               └── route.ts                # Admin dealer management
│
├── components/
│   └── navigation/
│       └── UserNav.tsx                     # Unified navigation component
│
├── lib/
│   └── db/
│       └── supabase.ts                     # Supabase client setup
│
├── middleware.ts                           # Auth & admin protection
└── SAFE_DATABASE_SCHEMA.sql                # Database schema (safe to re-run)
```

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ installed
- A Clerk account (https://clerk.com) - with Organizations enabled
- A Supabase account (https://supabase.com)
- An OpenAI API key (https://platform.openai.com)

### 2. Clone and Install

```bash
cd DealerDescriptionsPro
npm install
```

### 3. Set Up Clerk Authentication

1. Go to https://dashboard.clerk.com/
2. Create a new application
3. Enable **Organizations** in your Clerk app settings
4. Enable email/password and Google OAuth authentication
5. **Important**: In Clerk Dashboard → Customize → General:
   - Change application name from "My Application" to "DealerDescriptionsPro"
6. Copy your API keys to `.env.local`

### 4. Set Up Supabase Database

1. Create a new project at https://app.supabase.com/
2. Go to the SQL Editor
3. Copy and run the **entire contents** of `SAFE_DATABASE_SCHEMA.sql`
   - This script is safe to re-run (won't error on existing objects)
   - Creates tables: `prompts`, `dealers`, `usage_logs`
   - Sets up indexes, RLS policies, and triggers
4. Go to Project Settings > API and copy your credentials
5. Add them to `.env.local`

### 5. Get OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Create a new API key
3. Add it to `.env.local`

### 6. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

Fill in all the values:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx

# OpenAI
OPENAI_API_KEY=sk-proj-xxxxx

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxx

# Admin Access (comma-separated Clerk user IDs)
ADMIN_USER_IDS=user_xxxxx
```

### 7. Run the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### 8. Set Up Your First Admin User

1. Sign up through the app at http://localhost:3000
2. After signing in, go to `/u/generate`
3. **Look for the yellow banner** at the top showing your Clerk User ID
4. Copy your user ID (starts with `user_`)
5. Add it to `ADMIN_USER_IDS` in `.env.local`:
   ```env
   ADMIN_USER_IDS=user_2abc123xyz
   ```
6. Restart the dev server
7. Navigate to `/a/dealers` to access the admin panel

## Multi-Tenancy with Clerk Organizations

This app uses **Clerk Organizations** for multi-tenancy:

- Each Clerk Organization = One Dealership
- Multiple users can belong to the same organization
- Database uses `clerk_org_id` to link dealers to organizations
- User actions are scoped to their organization automatically

**Creating a New Dealership:**
1. User signs up and creates or joins an organization in Clerk
2. First time they visit `/u/settings`, a dealer record is auto-created
3. They can configure branding (logo, name) and description settings

## Usage

### For Dealership Users

1. **Sign up or log in** at the landing page
2. **Configure your dealership** at `/u/settings`:
   - Dealership Name (shown in navigation)
   - Logo URL (displayed in 3:1 wide format)
   - Description Length (in words)
   - Closing Paragraph (added to all descriptions)
3. **Generate descriptions** at `/u/generate`:
   - Paste vehicle details from your DMS or website
   - Add special notes (optional)
   - Click "Generate Description"
   - Copy the result to your clipboard

### For Admins

1. Navigate to `/a/dealers` to view:
   - Total dealers and active count
   - Total generations across all dealers
   - Table of all dealers with generation counts
2. Future features (coming soon):
   - Prompt editor at `/a/prompts`
   - Usage logs at `/a/logs`
   - Dealer impersonation

## Database Schema

The database includes three main tables:

### `prompts`
Stores AI system prompts for description generation
- `id`, `name`, `content`, `is_active`
- Default prompt included with placeholders: `{{VEHICLE_DETAILS}}`, `{{SPECIAL_NOTES}}`, `{{CLOSING_PARAGRAPH}}`, `{{DESCRIPTION_LENGTH}}`

### `dealers`
Stores dealership information and settings
- `id`, `clerk_org_id` (links to Clerk Organization)
- `name`, `dealership_name`, `logo_url`
- `language` (for future multi-language support: en, es, fr, de)
- `closing_paragraph`, `description_length`
- `status` (active, suspended, inactive)

### `usage_logs`
Tracks all AI generation requests
- `id`, `clerk_user_id`, `clerk_org_id`, `dealer_id`
- `input_data`, `output_text`, `output_length`, `tokens_used`
- `created_at`

See `SAFE_DATABASE_SCHEMA.sql` for complete schema with indexes, RLS policies, and triggers.

## API Routes

### User API Routes (Authenticated)
- `POST /api/chat` - Generate description via OpenAI
- `GET /api/dealer/info` - Get dealership branding for navigation
- `GET /api/dealer/settings` - Get dealer settings
- `POST /api/dealer/settings` - Update dealer settings

### Admin API Routes (Admin Only)
- `GET /api/admin/dealers` - List all dealers with generation counts
- `POST /api/admin/dealers` - Create new dealer (future)

## Security

- **Row Level Security (RLS)** enabled on all Supabase tables
- **Clerk** handles authentication and session management
- **Middleware** protects routes:
  - `/u/*` requires authentication
  - `/a/*` requires admin user ID in `ADMIN_USER_IDS`
  - Redirects unauthenticated users to landing page
- **API routes** verify authentication before processing
- **Service role key** only used server-side (never exposed to client)
- **Future-proof route checking** with trailing slashes (`/a/`, `/u/`)

## Deployment to Vercel

### Quick Deploy

1. Push your code to GitHub
2. Go to https://vercel.com
3. Import your repository
4. Add all environment variables from `.env.local`
5. Deploy

### Environment Variables on Vercel

Add these in Vercel Project Settings → Environment Variables:

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
CLERK_SECRET_KEY
OPENAI_API_KEY
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
ADMIN_USER_IDS
```

## Roadmap

### High Priority
- Prompt editor for admins (`/a/prompts`)
- User management in settings (invite/remove org members)
- Usage logs page (`/a/logs`)

### Medium Priority
- Admin impersonation feature
- Create dealer functionality in admin panel
- Bulk description generation

### Low Priority
- Logo file upload (instead of URL)
- Custom color themes per dealership
- CSV import for batch processing
- Description history and favorites
- Multi-language interface support
- API for third-party integrations

## Troubleshooting

### "auth is not a function" error
- Make sure you're using `auth()` from `@clerk/nextjs/server` in API routes (server-side)
- Use `useUser()` hook in client components

### Database errors about missing columns
- Run `SAFE_DATABASE_SCHEMA.sql` in Supabase SQL Editor
- This script safely adds missing columns without errors

### Can't access admin panel
- Check that your Clerk user ID is in `ADMIN_USER_IDS` in `.env.local`
- Restart dev server after changing environment variables
- User ID must start with `user_` (not org ID)

### Logo not showing in navigation
- Verify logo URL is accessible and valid
- Recommended format: 3:1 aspect ratio (e.g., 300x100px)
- Use PNG or SVG with transparent background

## Support

For issues or questions, please open an issue in the repository.

## License

Proprietary - All rights reserved
