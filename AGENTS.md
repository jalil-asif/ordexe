<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## What this is

The web side of Ordexe, a multi-tenant e-commerce SaaS (stores, products, orders, customers, plans and billing). Two Next.js 16 apps in one pnpm + Turborepo workspace; the API is in `../ordexe-api` (NestJS, `:4000` here, the code's default is 5000; prefix `/api`) and is released together with the web build.

- `apps/dashboard` (`:3000`, `ordexe.app`): marketing and legal pages, Google sign-in, and the merchant dashboard at `/admin/stores/:storeId/...` (`storeId` is the store's publicId).
- `apps/storefront` (`:3001`, `<slug>.ordexe.app` and merchants' own domains): every store's public shop. `src/proxy.ts` rewrites a store host to `/<slug>/...`; in local dev it is `localhost:3001/<slug>`.
- `packages/shared` (`@ordexe/shared`): types, the API client, the public storefront API and hooks, host and URL rules, phone, money and WhatsApp helpers. Has most of the Vitest tests (the dashboard's plan helpers, `src/lib/subscription.test.ts`, and the plan picker's rules, `PlanPicker.test.ts`, are the others; the picker test renders the component to HTML with `renderToStaticMarkup`, no browser library, and the dashboard's Vitest config has the app's `@/` alias).
- `packages/ui` (`@ordexe/ui`): shadcn/Radix primitives, theme CSS, `PhoneInput`.
- `packages/commerce` (`@ordexe/commerce`): the checkout form and invoice pieces both apps use.

Stack: React 19, Tailwind 4, TanStack Query (server data), Zustand (cart, list filters, onboarding), React Hook Form + Zod. Next.js is installed per app, so its docs are at `apps/dashboard/node_modules/next/dist/docs/`.

## Run and check

```
pnpm install            # Node 24+ (nvm use 26 here; the default Node is older)
pnpm dev                # both apps (dev:dashboard / dev:storefront for one)
pnpm typecheck && pnpm lint && pnpm test      # or: pnpm check
```

Env lives in `apps/<app>/.env.local` (see `.env.example`); never print or commit real values. There is no Prettier here: match the surrounding style. Lint has 4 old warnings; don't add new ones.

## Conventions

- **The API is the source of truth.** Never mirror what it decides: plans, limits, prices and features come from the API (`usePlans()`, `useStoreEntitlements`, the user's `stores[].plan`), not from hard-coded values. The API enforces everything; the UI only shows it early. The exceptions are words. Basic is the fixed fallback plan (the API's `DEFAULT_PLAN_KEY`, always on sale), so the billing screens say "Basic" and `DowngradeChanges` finds it by its key. The marketing and legal copy also names plans and numbers: the pricing page's description and the FAQ say 30 orders, the FAQ says Basic has one team member besides the owner and Pro five, `KeyFeatures` names Pro, the terms name Basic, and the refund page's examples use Pro at ৳499 a month and ৳4,990 a year. Edit those when a plan, price or limit changes.
- **Plan features in the dashboard:** show the control, locked, instead of hiding it, and say so where it sits with an `UpgradeBanner` (the cheapest plan with more of it, picked by `useUpgradeTarget` for the banner and the dialog alike, and an Upgrade button that opens that dialog; nothing once the plan has the most). `PlanLockedButton` opens the upgrade dialog, or runs its `onLocked` (a locked Export reveals the banner in the toolbar); `FeatureGuard` guards pages opened by URL; `usePlanLimitHandler` turns the API's `PLAN_LIMIT_REACHED` / `FEATURE_NOT_AVAILABLE` / `ORDER_LOCKED` errors into that dialog. Banners and alerts that ask for money settle it in place, never with a link to Billing: Renew opens `PlanChangeDialog` (See plans, beside it, opens this dialog), Keep my plan runs the mutation, any Upgrade opens this dialog (`anyPlan: true` when the store's own plan is ending, so cheaper plans can be chosen too, and that plan, or the popular one once it is off sale, is the one highlighted; only a gateway payment still returns to the Billing page, for its receipt). Always pass the store (`useUpgradePrompt(storePublicId)`): the dialog buys for it, and with none it buys nothing. Pass the plan feature (`showUpgrade({ feature })`, `<PlanLockedButton feature=...>`): the dialog says what it does (the words are in `upgrade-copy.ts`) and shows every plan from the catalog (`PlanPicker`, on Yearly first like the pricing page and Billing's Change plan card), the cheapest one with more of it highlighted, each with a button that opens `PlanChangeDialog` to buy it right there; give `title` and `message` only for words of its own (a locked order) or when the API gave only text. A downgrade warning lists everything lost, what hurts most first (`DowngradeChanges`); `BillingView` owns the cancel and move-to-Basic dialogs so each can offer the other.
- **Roles in the dashboard:** the API enforces them (`ordexe-api/src/common/rbac/role-permissions.ts`); the dashboard shows each role what it can use and says so when it can only look, never an error after a click. `useStoreAccess` holds the flags (`isAdmin`, `canViewTeam`, `canEditWebsite`), and `isAdminMember` in `types/team.ts` is the one place that says who counts as an admin (the owner, or the admin role): call it, never write the check again. Staff see the team's members but not its invitations, and have no General settings (`RoleGuard` on the page, no sidebar link). **The website pages are view-only for anyone who is not the owner or an admin:** `WebsiteDesignLayout` shows a "View only" note and wraps the editor in a disabled `<fieldset>` (so no field, switch or button works and nothing saves on blur), the Appearance tab and page are admin-only, and every control that adds, deletes, reorders or resets sits in `EditOnly` or checks `useCanEditWebsite()` (`ReorderButtons`, the Add controls, each card's footer, the image dropzone, the checkout auto-seed). A new website editor must do the same: nothing may write on load or on drop for someone who may only look. `RoleGuard` has no fallback: it shows Access Denied, so put a role check around a control with `canManageMembers`-style flags, not a nested guard.
- **Order lock:** past a plan's monthly order limit the API still takes the order but locks it (`locked: true`, with no `publicId`; only its number, time, total and status). The dashboard shows it as a greyed row that says "Locked" (a click opens the upgrade dialog; the row has no button, the banner is the one Upgrade button), its page as a locked box (`LockedOrderCard`), and a banner, the attention card and the usage meter with the count (`useOrderLimit`); the create-order form warns once the limit is used. Checkout never pauses: the storefront never says "paused" or reports anything, a locked order's shopper gets no WhatsApp link to the store, and shoppers never hear about plans.
- **Phones:** always `PhoneInput` (fixed `+880`, Bangladesh only for now); values are E.164 (`+8801712345678`). Validate with `@ordexe/shared/lib/phone`, never your own regex. One phone number is one customer.
- **Money and numbers:** `formatMoney` / `formatNumber` from `@ordexe/shared/lib/format`; no `toLocaleString` or `Intl`.
- **Server data** goes through a service in `src/services`, a hook in `src/hooks` (TanStack Query, with keys invalidated after writes), then components. Forms use React Hook Form with a zod schema in `src/schemas`; show an API field error on its field, not only in a toast.
- **Components:** features live in `src/components/features/<area>`; shared primitives in `@ordexe/ui`. Reuse them before adding new ones. Simple, readable code; no abstractions for one use.
- **Images** go through `MediaImage`; uploads use R2 presigned URLs via the API.

## Don't

- Commit or push unless the user says so, each time.
- Sign in to Google or any production identity provider, or point the apps at a production API.
- Add Prettier or reformat files you didn't change.
