# DealerDescriptionsPro - Future Enhancements

## High Priority

- [ ] **Admin Error Display System**
  - Refactor error handling across all API routes to show detailed errors to admin users on screen
  - Currently errors only go to console logs - admins should see stack traces, error codes, etc.
  - Regular users should still see friendly error messages
  - Location: All `/app/api/**/*.ts` files

## Medium Priority

- [ ] **Bulk CSV Generation**
  - Upload CSV with vehicle details (year, make, model, VIN, features, etc.)
  - Generate descriptions for 10-50+ vehicles at once
  - Download results as CSV
  - Show progress bar during generation
  - Location: New page at `/u/bulk-generate`

- [ ] **User Generation History**
  - Show dealers their own past generations at `/u/history`
  - Search/filter by vehicle, date, VIN
  - Re-copy or regenerate from previous inputs
  - Currently descriptions aren't saved for users (only in logs table)

- [ ] **Logo File Upload**
  - Replace URL-based logo system with direct file upload
  - Store in Supabase Storage or Cloudinary
  - Auto-resize to optimal dimensions (200x60px)
  - Currently: Dealers paste image URLs in settings

## Low Priority

- [ ] **Theme Customization**
  - Let dealers customize primary/secondary colors
  - White-label branding options
  - Would require Tailwind config changes or CSS variables

- [ ] **Dashboard Stats for Dealers**
  - Show individual dealer their own stats at `/u/dashboard`
  - Total generations, tokens used this month, most common vehicle types
  - Charts/graphs for usage over time

- [ ] **Email Notifications**
  - Send dealers monthly usage reports
  - Alert admins when a dealer exceeds usage thresholds
  - Welcome email for new dealer onboarding

- [ ] **API Rate Limiting**
  - Prevent abuse by limiting generations per dealer per hour/day
  - Show remaining quota in UI
  - Admin override for premium dealers

## Completed ✓

- [x] Admin logs page with usage metrics (`/a/logs`)
- [x] Dealer impersonation system (no Clerk Pro needed)
- [x] Fuzzy duplicate detection for dealer names
- [x] Add/Edit dealers from admin panel
- [x] Admin settings page with system prompt editor
- [x] Multi-tenancy with Clerk Organizations
- [x] Usage tracking (tokens, generations per dealer)

---

## Notes

- Keep this file updated as new ideas come up
- Mark items complete when merged to main
- Use GitHub Issues for anything actively being worked on
