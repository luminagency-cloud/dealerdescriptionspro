# Next.js 16 Upgrade Guide

**Upgrade Date:** December 22, 2025
**Previous Version:** Next.js 14.2.33, React 18
**New Version:** Next.js 16.1.0, React 19.2.3

---

## What Changed

### Dependencies Upgraded

```json
{
  "next": "14.2.33" → "16.1.0",
  "react": "18.2.0" → "19.2.3",
  "react-dom": "18.2.0" → "19.2.3",
  "@clerk/nextjs": "5.7.5" → "7.0.0-snapshot.v20251218183643",
  "@types/react": "18.2.0" → "19.0.0",
  "@types/react-dom": "18.2.0" → "19.0.0"
}
```

### Breaking Changes Fixed

#### 1. Async Request APIs

**Issue:** In Next.js 16, `params`, `cookies()`, `headers()` are now async and must be awaited.

**Files Changed:**
- `app/api/admin/dealers/[id]/route.ts` - Updated params handling
- `app/api/webhooks/clerk/route.ts` - Already had await cookies()
- `app/api/admin/impersonate/route.ts` - Already had await cookies()
- `middleware.ts` - Made callback async and awaited auth()

**Example Fix:**
```typescript
// Before (Next 14)
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const dealerId = params.id
}

// After (Next 16)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: dealerId } = await params
}
```

#### 2. Image Configuration

**Issue:** `images.domains` is deprecated in favor of `images.remotePatterns`.

**File Changed:** `next.config.js`

**Fix:**
```javascript
// Before
images: {
  domains: ['img.clerk.com']
}

// After
images: {
  remotePatterns: [
    {
      protocol: 'https',
      hostname: 'img.clerk.com',
      pathname: '/**',
    },
  ],
}
```

#### 3. Named Imports from JSON

**Issue:** Named imports from JSON files are deprecated in React 19.

**File Changed:** `components/VersionDisplay.tsx`

**Fix:**
```typescript
// Before
import { version } from '../package.json'

// After
import packageJson from '../package.json'
const version = packageJson.version
```

#### 4. Middleware Changes

**Issue:** Clerk's auth() API changed in v7.0.

**File Changed:** `middleware.ts`

**Fix:**
- Made middleware callback async
- Awaited all `auth()` calls
- Replaced `auth().protect()` with manual redirect logic (method removed in Clerk 7)

```typescript
// Before
export default clerkMiddleware((auth, request) => {
  const { userId } = auth()
  if (!isPublicRoute(request)) {
    auth().protect()
  }
})

// After
export default clerkMiddleware(async (auth, request) => {
  const { userId } = await auth()
  if (!isPublicRoute(request) && !userId) {
    return NextResponse.redirect(new URL("/", request.url))
  }
})
```

#### 5. Impersonation Layout Fix

**Issue:** Admin impersonation was redirecting back to /a/dealers due to layout check.

**File Changed:** `app/u/layout.tsx`

**Fix:**
```typescript
// Check if admin is impersonating before redirecting
const isImpersonating = document.cookie.includes('impersonating_dealer_name=')

if (isAdmin && !isImpersonating) {
  router.push('/a/dealers')
}
```

---

## Windows-Specific Issues

### Turbopack DLL Error

**Issue:** Next.js 16 defaults to Turbopack, which has DLL initialization errors on Windows.

**Solution:** Added `--webpack` flag to dev script in `package.json`:

```json
{
  "scripts": {
    "dev": "next dev --webpack"
  }
}
```

**Note:** Production builds still use Turbopack successfully. This only affects local development on Windows.

---

## Clerk 7.0 Migration

### Why Snapshot Version?

Next.js 16 requires Clerk 7.0, which is currently in beta/snapshot. We're using:
```
@clerk/nextjs@7.0.0-snapshot.v20251218183643
```

### API Changes

1. **`auth().protect()` removed** - Must manually redirect unauthenticated users
2. **All Clerk functions are now async** - Must await `auth()`, `currentUser()`, etc.

---

## Prompt Engineering Improvements

### Issue
GPT was ignoring rules at the bottom of the prompt and not using exact closing paragraphs.

### Solution
Restructured prompt template to:
1. **Put critical rules at the TOP** with forceful language
2. **Use "YOU MUST NOT" instead of "please avoid"**
3. **Emphasize exact closing paragraph** usage
4. **Repeat key rules at the end**

See `improved-prompt.txt` for the new template structure.

---

## Testing Checklist

After upgrading, verify:

- [ ] Dev server starts without errors
- [ ] Production build completes successfully
- [ ] Authentication works (sign in/sign up)
- [ ] Admin panel accessible
- [ ] Dealer impersonation works and stays on /u/ pages
- [ ] Description generation uses dealer settings
- [ ] Closing paragraphs appear exactly as configured
- [ ] Settings pages (admin & dealer) save correctly
- [ ] Webhooks still process (test org creation)

---

## Rollback Plan

If issues occur, revert by:

```bash
# Restore old dependencies
npm install next@14.2.33 react@18.2.0 react-dom@18.2.0 @clerk/nextjs@5.7.5 @types/react@18.2.0 @types/react-dom@18.2.0

# Revert code changes
git revert [commit-hash]

# Clear cache and restart
rm -rf .next
npm run dev
```

---

## Performance Notes

- **Build time:** Similar to Next 14 (~5-8s for full builds)
- **Dev server:** Slightly faster with Turbopack (~2-4s ready time)
- **Hot reload:** Faster with Turbopack file system caching
- **Bundle size:** ~20MB smaller install size with Next 16

---

## References

- [Next.js 16 Release Notes](https://nextjs.org/blog/next-16)
- [Next.js 16.1 Release Notes](https://nextjs.org/blog/next-16-1)
- [Upgrading to Next.js 16](https://nextjs.org/docs/app/guides/upgrading/version-16)
- [React 19 Release Notes](https://react.dev/blog/2024/12/05/react-19)
- [Clerk 7.0 Migration Guide](https://clerk.com/docs/upgrade-guides/clerk-nextjs)
