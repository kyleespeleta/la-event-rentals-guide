# LESSONS — Hard Engineering Rules

1. **Fail-First Verification:** Write deterministic checks in `check.mjs` that exit `1` with `EXPECTED | SAW | LOCATION` BEFORE declaring any step done. Prove the harness catches deliberate violations first.
2. **No Fabricated Data:** Every company, address, phone number, founding/scale fact, and URL in `data/vendors.json` must come from live web verification and live HTTP check. Use `null` if a phone number is unlisted—never `555` or guessed numbers.
3. **No Unpaid Endorsement:** Do not mark unverified/unpaid vendors as `"featured": true`. Render an explicit `"Featured Warehouse Slot Available ($199/mo)"` card linking to `/get-featured/` at position 1.
4. **Mobile Overflow Zero-Tolerance:** At `390x844`, `document.documentElement.scrollWidth <= window.innerWidth` must hold on every page, and the `<h1>` and Calculator card must start visibly above the fold (`boundingBox.y < 844`).
5. **Accessible Forms Everywhere:** Every `<input>`, `<select>`, and `<textarea>` must have a programmatic `<label for="...">` (or wrapping `<label>`).
6. **Zero Banned AI-Slop Copy:** Enforce exact case-insensitive checks in `check.mjs` for all banned marketing phrases across all built `.html` pages.
7. **Placeholder Hygiene:** `check.mjs` must reject `TODO`, `Lorem ipsum`, `example.com`, and `[Insert` in `data/vendors.json` and `dist/`. Note: configurable endpoint placeholders in `config.mjs` must never use `example.com`.
8. **Human Approval Gate on Automated Health Checks:** Monthly verification opens a Pull Request rather than force-pushing directly to `main`, especially if any vendor URL goes dead.
9. **Stop-After-Two Rule:** If the same check fails twice in a row after two distinct fixes, log root cause and state in `LOOP_LOG.md` and pause for human review.
10. **Drain or Cancel `fetch()` Bodies:** Always call `await res.body?.cancel()` in Node HTTP health-check loops so unread keep-alive sockets never hang CLI or GitHub Actions exits.
