---
name: frontend-design-direction
description: Set an ECC-specific frontend design direction for production UI work. Use when building or improving websites, dashboards, applications, components, landing pages, visual tools, or any web UI that needs stronger product-specific design judgment.
metadata:
  origin: community
---

# Frontend Design Direction

Use this skill when the work is not just making UI function, but making it feel
purposeful, polished, and appropriate to the product domain.

Source: salvaged from stale community PR #1659 by `linus707`. Enriched with Ordexe production frontend conventions.

Note: ECC intentionally does not rebundle the canonical Anthropic
`frontend-design` skill. Install that from `anthropics/skills` when you want the
official upstream skill. This skill is the ECC-specific design-direction salvage
of the useful local guidance from #1659.

## When to Use

- The user asks to build a web page, app, dashboard, artifact, component, or UI.
- The user asks to make an interface more polished, distinctive, beautiful, or
  less generic.
- The implementation needs visual hierarchy, typography, color, motion, layout,
  and interaction choices.
- The current UI works but reads as flat, generic, templated, or mismatched to
  the audience.

## Design Direction

Before coding, choose a specific direction:

1. Purpose: what job does the interface do?
2. Audience & Mobile-First Priority: The primary customer of the app is a mobile user. Design every screen, component, and interaction **mobile-first**. The experience must feel native, effortless, and comfortable on mobile phones (thumb-friendly touch targets, responsive bottom/side drawers, fluid scrolling, zero horizontal overflow).
3. Tone: utilitarian, editorial, playful, industrial, refined, technical,
   maximal, minimal, dense, calm, or another explicit direction.
4. Memorable detail: one design idea that makes the result feel intentional.
5. Constraints: mobile-first responsiveness, touch ergonomics, framework, accessibility, performance, and existing design system.

Match the direction to the domain. A SaaS operations tool should usually be
dense, quiet, and scannable. A portfolio, launch page, game, or editorial piece
can be more expressive. Do not force a landing-page composition onto a tool that
needs repeated daily use.

## Implementation Guidance

- **Mobile-First & Touch Ergonomics**: Design from mobile viewports up (`sm:`, `md:`, `lg:` as desktop enhancements, never retrofitted fallbacks). All interactive controls, buttons, and form inputs must have comfortable touch targets (at least 40x40px / `h-10` or larger). Ensure inputs do not trigger mobile browser zoom or layout shifting.
- **Responsive Navigation & Drawers**: On mobile phones, prefer slide-over sheets (`Sheet`), full-width action buttons, and easily reachable bottom/top navigation bars over cramped desktop layouts.
- Build the actual usable experience as the first screen unless the user
  explicitly asks for marketing copy.
- Use existing project components, tokens, icon libraries, and routing patterns
  before introducing a new visual system.
- **Strict Design Token Adherence**: Never introduce external hex colors or ad-hoc color utilities when canonical CSS variables or Tailwind tokens exist (e.g., `globals.css`). Derive all backgrounds, text, borders, and charts from semantic tokens (`bg-subtle`, `bg-card`, `bg-muted`, `bg-popover`, `bg-primary`, `bg-chart-*`, `border-border`) to guarantee flawless dark mode coherence.
- **Modular App Router Architecture**: Route pages (`page.tsx`) should remain minimal Server Components that export canonical SEO `metadata`. Client interactivity (`"use client"`), layout containers, and stateful widgets must be extracted into modular subcomponents located in dedicated feature directories (e.g., `/components/features/<feature-name>/`).
- **Responsive Showcase Restraint**: In split-screen or multi-column layouts featuring a visual showcase or graphic preview on desktop, explicitly hide the graphic container on mobile viewports (`hidden md:flex`) rather than stacking it vertically. This ensures immediate mobile access to core interactive forms without vertical scroll fatigue.
- **Shadcn Component Integration & CLI Mandate**: Prioritize standard shadcn UI primitives (`Card`, `Button`, `DropdownMenu`, `Badge`) for UI structure before inventing custom DOM hierarchies. When adding a new shadcn component (e.g. `checkbox`, `switch`, `dialog`), **ALWAYS run the official shadcn CLI command** (`pnpm dlx shadcn@latest add <component> -y` or `npx shadcn@latest add <component> -y`) to generate the component code. Never hand-write or guess shadcn component files from memory, as this project relies on specific preset styles (like `"radix-maia"` in `components.json`) that include custom Radix primitive wrappers, data attributes (`data-checked:`, `data-size=`), and sizing variants that hand-written code will miss.
- **Punchy Copy & Layout Cleanliness**: Keep user workflows focused. Trim verbose instructions into concise, scannable typography. Avoid crowding forms with redundant selector widgets when a clean dropdown menu suffices.
- Use real or generated visual assets when the interface depends on images,
  products, places, people, gameplay, charts, or inspectable media.
- Prefer contextual typography and spacing over generic oversized hero text.
- Keep palettes multi-dimensional: avoid a UI dominated by one hue family.
- Design responsive constraints explicitly: grids, aspect ratios, min/max
  sizes, stable toolbars, and fixed-format controls should not shift when labels
  or hover states appear.
- Use motion sparingly but deliberately. Prefer high-signal transitions that
  clarify state over decorative animation.
- Verify text fit on mobile and desktop. Long labels must wrap or resize
  cleanly rather than overflowing.

## Anti-Patterns

- Do not hand-write or manually invent shadcn UI component files (`src/components/ui/*.tsx`) from memory or templates. Always run the official shadcn CLI command (`pnpm dlx shadcn@latest add <component> -y`) to ensure exact adherence to the project's configured style preset (e.g., `"radix-maia"`).
- Do not design desktop-first layouts and retrofit them for mobile with horizontal scrollbars, squished elements, or overlapping text.
- Do not use tiny touch targets for primary interactive buttons or links on mobile phones.
- Do not require hover states (`group-hover`, `hover:`) as the *only* way to reveal critical actions or information, as mobile touchscreen users cannot hover.
- Do not default to common generated patterns: purple gradients, decorative
  blobs, oversized cards, vague hero copy, or stock-like atmospheric media.
- Do not hardcode arbitrary hex colors (`#EEF2FF`, `#F8FAFC`) bypassing established theme variables.
- Do not put `"use client"` directly on App Router route pages (`page.tsx`) when client logic can be isolated in feature subcomponents.
- Do not stack bulky desktop preview illustrations below mobile forms.
- Do not add UI cards inside other cards.
- Do not use a single decorative style everywhere when the domain calls for
  restraint.
- Do not hide the primary product, tool, object, or workflow behind generic
  marketing sections.
- Do not add a new dependency for a design flourish unless it clearly pays for
  itself.
- Do not describe the UI's features inside the UI when the controls can speak
  for themselves.
- Do not over-style or override default styles for shadcn UI components (like `Input`, `Button`, `Select`, `Textarea`, `Card`). Trust the project's default theme! Avoid adding redundant or conflicting classes like `h-10`, `rounded-xl`, `bg-background`, `border-input`, or custom focus rings (`focus-visible:ring-...`) to standard shadcn inputs and buttons unless explicitly needed for layout positioning or a unique variant.

## Review Checklist

- All shadcn UI components (`src/components/ui/*`) were installed via the official shadcn CLI command rather than being hand-written or approximated.
- Standard shadcn UI components (`Input`, `Button`, `Select`, `Textarea`) use clean theme defaults without excessive style overrides or redundant classes.
- The design is strictly **mobile-first**, feeling effortless and native on mobile phones.
- Touch targets are comfortable and ergonomic for thumb reach on mobile screens.
- No critical actions or information are hidden exclusively behind hover states.
- Route pages are clean Server Components exporting SEO metadata, delegating interactivity to feature subcomponents.
- All colors are strictly derived from canonical design tokens (`globals.css`), with zero hardcoded external hex codes.
- Responsive screens (`< md`) cleanly omit secondary desktop visual showcases to prioritize core forms.
- The first viewport immediately communicates the product, workflow, or object.
- The visual hierarchy supports scanning and repeated use.
- Typography fits the container and does not overlap adjacent content.
- Color choices have contrast and do not collapse into a one-note palette.
- Icons are used for familiar tool actions where available.
- Responsive layout has stable dimensions for boards, grids, toolbars,
  controls, tiles, and counters.
- Assets render and carry the subject matter instead of acting as filler.
- Motion improves orientation and does not mask sluggishness.
- The result matches the repo's existing frontend conventions unless there is a
  clear reason to depart.
