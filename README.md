# DealerDescriptionsPro

AI-powered vehicle description generator for auto dealerships. Transform your inventory data into compelling, sales-driven descriptions in seconds.
(Coding in ClaudeCode)

---

## Quick Links

- **[Setup Guide](./docs/SETUP.md)** - Complete installation and configuration
- **[Deployment Guide](./docs/DEPLOYMENT_CHECKLIST.md)** - Deploy to Vercel
- **[Onboarding Setup](./docs/ONBOARDING_SETUP.md)** - User onboarding flow details

---

## Features

✨ **AI-Powered Descriptions** - Generate compelling vehicle listings using OpenAI GPT-4
🏢 **Multi-Tenant** - Clerk Organizations for seamless dealership management
🎨 **Custom Branding** - Each dealership can upload logo and customize settings
👥 **Multi-User** - Multiple staff members per dealership
🛡️ **Admin Panel** - Centralized dealer management and monitoring
📊 **Usage Tracking** - Monitor AI generation usage and costs
🌍 **Multi-Language** - Generate descriptions in English, Spanish, French, or German
📧 **Waitlist System** - Collect leads with integrated waitlist form
👤 **Impersonation** - Admins can view app as any dealer for support
🔢 **Auto-Versioning** - Automatic semantic versioning on every commit
📈 **Member Analytics** - Track organization membership counts per dealer

---

## Tech Stack

- **Framework**: Next.js 16.1 (App Router) with TypeScript
- **Runtime**: React 19
- **Authentication**: Clerk 7.0 (Organizations for multi-tenancy)
- **Database**: Supabase (PostgreSQL with Row Level Security)
- **AI**: OpenAI GPT-4
- **Styling**: Tailwind CSS
- **Hosting**: Vercel

---

## Getting Started

### Prerequisites

- Node.js 18+
- Accounts on [Clerk](https://clerk.com), [Supabase](https://supabase.com), and [OpenAI](https://platform.openai.com)

### Quick Setup

```bash
# Clone repository
git clone https://github.com/luminagency-cloud/dealerdescriptionspro.git
cd dealerdescriptionspro

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Configure .env.local with your API keys
# (See Setup Guide for details)

# Run development server
npm run dev
```

Visit `http://localhost:3000` to get started.

**For detailed setup instructions**, see [docs/SETUP.md](./docs/SETUP.md).

---

## Project Structure

```
dealerdescriptionspro/
├── app/
│   ├── page.tsx                  # Landing page (auto-redirects)
│   ├── u/                        # USER ROUTES
│   │   ├── generate/             # Generate descriptions
│   │   ├── settings/             # Dealership settings
│   │   └── onboarding/           # New user onboarding
│   ├── a/                        # ADMIN ROUTES (SynergyMedia only)
│   │   ├── dealers/              # Dealer management
│   │   └── settings/             # Admin settings
│   └── api/                      # API routes
│       ├── chat/                 # OpenAI integration
│       ├── dealer/               # Dealer info & settings
│       ├── onboarding/           # Dealer creation
│       └── admin/                # Admin operations
├── components/
│   └── navigation/
│       └── UserNav.tsx           # Unified navigation with branding
├── lib/
│   └── db/
│       └── supabase.ts           # Supabase client
├── docs/                         # Documentation
│   ├── SETUP.md                  # Complete setup guide
│   ├── DEPLOYMENT_CHECKLIST.md   # Deployment steps
│   ├── TEST_PLAN.md              # Testing checklist
│   └── ONBOARDING_SETUP.md       # Onboarding flow details
├── middleware.ts                 # Auth & admin protection
└── SAFE_DATABASE_SCHEMA.sql      # Database schema (idempotent)
```

---

## Architecture

### Multi-Tenancy Model

- **Each Clerk Organization = One Dealership**
- Multiple users can belong to the same organization
- Database uses `clerk_org_id` to scope all data
- User actions automatically scoped to their organization

### Admin Organization

- **SynergyMedia** org contains all admin users
- Any member of SynergyMedia has admin access
- Admins can view and manage all dealerships
- Regular dealership users have no admin access

### Route Structure

- **`/`** - Landing page (redirects authenticated users)
- **`/u/*`** - User routes (requires authentication + organization)
- **`/a/*`** - Admin routes (requires SynergyMedia membership)
- **`/api/*`** - API endpoints (authenticated)

---

## Usage

### For Dealership Users

1. **Sign up** at the landing page
2. **Create** a dealership during onboarding, or accept an invitation to an existing one
3. **Configure branding** at `/u/settings`:
   - Upload logo in Clerk
   - Set dealership name
   - Customize description length and closing paragraph
   - Choose description language
4. **Generate descriptions** at `/u/generate`:
   - Paste vehicle details
   - Add special notes (optional)
   - Click "Generate Description"
   - Copy to clipboard

### For Admins (SynergyMedia Members)

1. **View all dealers** at `/a/dealers`:
   - Total dealers, active count, and total generations
   - Member count per dealer organization
   - Create new dealers with automatic invitations
   - Edit dealer settings and status
   - **Impersonate dealers** with "View As" button for support
2. **View usage logs** at `/a/logs`:
   - Monitor all AI generations across platform
   - Filter by dealer
   - View token consumption
3. **Manage settings** at `/a/settings`:
   - Configure global AI prompt template
   - Support placeholders for customization
4. **View waitlist** - Check database for email signups

---

## Database Schema

### Tables

**dealers**
- Stores dealership info and settings
- Linked to Clerk org via `clerk_org_id`
- Includes branding, language, and description preferences

**prompts**
- AI prompt templates for generating descriptions
- Managed by admins, used globally
- Supports placeholders for customization

**waitlist**
- Email signups for product launch notifications
- Captures first name and email
- Public access (no auth required)

**usage_logs**
- Audit trail of all AI generations
- Tracks token usage, dealer_id, and outputs
- Used for billing and analytics

See `SAFE_DATABASE_SCHEMA.sql` for complete schema with RLS policies.

---

## Deployment

Deploy to Vercel in minutes:

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy
5. Update Clerk authorized domains

**For detailed deployment steps**, see [docs/DEPLOYMENT_CHECKLIST.md](./docs/DEPLOYMENT_CHECKLIST.md).

### Custom Domain

To use a custom subdomain like `ddp.synergymediaonline.com`:

1. Add domain in Vercel → Settings → Domains
2. Add CNAME record in your DNS:
   - Name: `ddp`
   - Value: `cname.vercel-dns.com`
3. Update Clerk authorized domains

---

## Environment Variables

Required environment variables:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx

# Clerk Redirects (use env vars, not dashboard)
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

# Application URL
NEXT_PUBLIC_APP_URL=https://your-domain.com

# OpenAI API
OPENAI_API_KEY=sk-proj-xxxxx

# Supabase Database
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxx

# Admin Organization
ADMIN_ORG_ID=org_xxxxx
NEXT_PUBLIC_ADMIN_ORG_ID=org_xxxxx
```

See [docs/SETUP.md](./docs/SETUP.md) for detailed configuration.

---

## Security

- ✅ Row Level Security (RLS) on all database tables
- ✅ Clerk handles authentication and session management
- ✅ Middleware protects all authenticated routes
- ✅ API routes verify authentication before processing
- ✅ Service role key never exposed to client
- ✅ Organization-scoped data access

---

## Troubleshooting

**Can't access admin panel?**
- Verify you're a member of SynergyMedia org in Clerk
- Check `ADMIN_ORG_ID` and `NEXT_PUBLIC_ADMIN_ORG_ID` are set
- Restart dev server after changing env vars

**Clerk authentication errors?**
- Verify API keys are correct
- Check authorized domains in Clerk Dashboard
- Restart dev server

**Database connection issues?**
- Check Supabase project is not paused
- Verify API keys are correct
- Run `SAFE_DATABASE_SCHEMA.sql` if tables are missing

**Dev server issues on Windows?**
- The dev script uses `--webpack` flag due to Turbopack DLL issues on Windows
- If you see EPERM errors, delete the `.next` folder and restart
- Hard refresh browser (Ctrl+Shift+R) after code changes

**GPT not following prompt rules?**
- Critical rules must be at the TOP of the system prompt
- Use forceful language: "YOU MUST NOT" instead of "please avoid"
- The closing paragraph must include "USE THIS EXACT TEXT VERBATIM"
- Edit the prompt at `/a/settings`

For more troubleshooting, see [docs/SETUP.md](./docs/SETUP.md#troubleshooting).

---

## Documentation

All documentation is in the [`/docs`](./docs) folder:

- **[SETUP.md](./docs/SETUP.md)** - Complete installation and configuration guide
- **[DEPLOYMENT_CHECKLIST.md](./docs/DEPLOYMENT_CHECKLIST.md)** - Step-by-step deployment to Vercel
- **[NEXTJS16_UPGRADE.md](./docs/NEXTJS16_UPGRADE.md)** - Next.js 16 & React 19 upgrade details
- **[ONBOARDING_SETUP.md](./docs/ONBOARDING_SETUP.md)** - Onboarding flow and architecture
- **[RESTRUCTURE_SUMMARY.md](./docs/RESTRUCTURE_SUMMARY.md)** - Architecture changes summary

---

## Roadmap

### Completed Features

- [x] Prompt editor for admins
- [x] Usage logs page with filtering
- [x] Waitlist form for lead generation
- [x] Admin impersonation for support
- [x] Member count tracking
- [x] Auto-versioning on commits
- [x] **Next.js 16 & React 19 upgrade** (December 2025)
- [x] **Improved prompt engineering** with forceful rule placement

### Planned Features

- [ ] User management UI (invite/remove org members)
- [ ] Bulk description generation
- [ ] Description history and favorites
- [ ] CSV import for batch processing
- [ ] Custom color themes per dealership
- [ ] API for third-party integrations
- [ ] Admin waitlist viewer page

---

## Support

For issues or questions:
- Review documentation in [`/docs`](./docs)
- Check [troubleshooting section](#troubleshooting)
- Open an issue on GitHub

---

## License

Proprietary - All rights reserved
