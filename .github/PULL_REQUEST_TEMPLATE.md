## Summary
Describe what changed and why.

## Checklist
- [ ] `npm run check` passes (ESLint `--max-warnings=0`, Oxlint, `tsc -b`, Vitest, guardrails)
- [ ] `npm run build` succeeds with zero chunk or TypeScript warnings
- [ ] Checked both **Farina Tipo 00** (light) and **Basalto Vesuviano** (dark) modes on mobile and desktop (for UI changes)
- [ ] No em dashes (`\u2014`) in `src/`, `index.html`, or `public/`, and no `Inter` font references
- [ ] No secrets or `.env.local` values committed
- [ ] Updated `CHANGELOG.md` if shipping a user-facing milestone
