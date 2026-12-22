# Your Village

Village helps families find and connect with the good services, specialists and community support already out there. Start with one need, from a nourishing meal to an extra pair of hands, and build a village around it.

The website provides service discovery and a personal support plan. A working web app at `/app` adds accounts, saved providers, in-app requests and replies, offers, completion confirmation, provider listing review and an unbilled referral ledger. The local preview uses fictional providers. It does not send email or process payments. See [the app runbook](docs/VILLAGE-APP.md) for its scope and deployment requirements.

## Family planner

The public /planner route serves the Expo web export in the same tab. The link from My village copies only category and progress choices. Browser plans use their own session key with preset roles, steps, calendar days and completion status. Closing the tab can lose the plan. An independent Remember my plan checkbox opts into local browser storage. Reply drafts are never persisted. Phone builds use the native store and do not sync. Run `npm run build:planner` before local website development and again after editing the planner. The production build installs mobile dependencies when needed and exports the planner before Next.js. See [the mobile runbook](mobile/README.md).

## Development

The native iPhone/Android family app is in [`mobile/`](mobile/README.md). It is an Expo/React Native implementation with its own install, checks and EAS build profiles. It shares the canonical service content and selection rules, and currently saves guest data only on the device. See its runbook for beta signing, native-device validation and remaining store release gates.

Use Node 24 (tested with 24.13). The app uses Node's built-in SQLite API.

```sh
npm ci
npm run dev
npm run typecheck
npm test
npm run build
npm run app:preview
```

Next.js 15, React 19, Tailwind CSS 4 and TypeScript. Marketing content pages are prerendered. `/api/leads` checks configuration with GET and handles website enquiries with POST. `/api/village/*` handles authenticated app operations, and `/app/*` provides the app interface. The existing sage palette and Newsreader / Plus Jakarta Sans fonts are retained.

## Project structure

- `content/services.ts`: authoritative service catalogue; the village map, interactive service guide, navigation and saved village derive from it.
- `content/existing-support.ts`: sixteen independent services and resources linked from discovery pages and the personal plan, with official source URLs. These are public starting points, not claimed partners or vetted provider profiles. Recheck the source pages before changing service descriptions.
- `components/ui/VillageMark.tsx`: shared brand mark for navigation and homepage.
- `app/village.css`: shared support tones and original service-guide styles.
- `app/village-experience.css`: builder, saved-village controls, catalogue and information-page styles, including mobile and print layouts.
- `app/village-lights.css`: shared forest-and-lantern scene, immediate selected-state lighting, short click animations and warm page treatments. Motion settles after each interaction and respects reduced-motion preferences.
- `components/village/`: shared draft context, add/remove buttons, navigation count, live map, builder, exports and optional enquiry.
- The homepage and builder use the same `VillageScene`. Clicking either map adds/removes the real saved choice. The homepage reveals a relevant service link after selection. On the saved page, lit circles focus a support card; unlit circles add support and focus its card.
- `/get-started` is one choice screen that leads directly to `/my-village`, with no intervening questionnaire. Legacy need/stage URLs and existing drafts remain supported.
- `components/village/SavedVillage.tsx` shows direct service actions, manual progress, filters, removal/undo and the saved map. Progress never implies a provider acknowledgement or booking. `VillageExports.tsx` creates local copies including all choices and their progress, with a manual copy fallback.
- `app/journey.css`: shared service actions, category links, saved progress, mobile layouts and print rules. Homepage category links open their service pages directly.
- `components/ui/VillageBrand.tsx` combines the circle mark with the wordmark for header/footer; `app/brand.css` styles the lockup. Preserve eight small circles around a larger centre and keep `public/favicon.svg` consistent with `VillageMark`.
- `lib/village.ts`: versioned draft parser and immutable selection updates. Only allowlisted choices and progress are restored. Device persistence is explicitly optional.
- `lib/assessment.ts`: stage options and shortlist selection. Keeps all selected services in their chosen order.
- `lib/use-lead-form.ts`: shared sending, success and error state with duplicate-submit protection.
- `lib/leads.ts`: same-origin browser transport; requires a positive delivery acknowledgement.
- `lib/lead-handler.ts`: bounded request validation and server-side webhook forwarding.
- `app/api/leads/route.ts`: environment configuration for the endpoint.
- `components/layout/InfoPage.tsx`: shared layout for informational pages.
- `tests/core.test.mjs`: transport, validation, error handling and shortlist regression checks.
- `tests/village.test.mjs`: cross-page selection, restored drafts, invalid storage, removal and data-minimisation regressions.
- `tests/analytics-url.test.mjs`: support and context query parameters are removed from analytics URLs.
- `docs/VILLAGE-NEXT.md`: product direction and next implementation milestones.

The legacy `/services/postpartum-carers` route now covers nannies and family care; its URL remains valid for existing links.

## Enquiry delivery

Direct email delivery is also supported through Resend. Set `RESEND_API_KEY`, `LEAD_TO_EMAIL` (the owner's private receiving inbox), and `LEAD_FROM_EMAIL` (a verified sender) in Vercel's **Production** environment, then redeploy. Do not put these settings in public client variables or commit their values. The destination is fixed on the server, never accepted from a visitor's request. Replies to the notification go to the visitor's email.

Create the email-service account and verify the sender before enabling public intake. Resend's `onboarding@resend.dev` sender is for testing and only sends to the account owner's email; use a verified domain for production. Receiving notifications in Gmail does not require moving that inbox to the new domain. No real email credentials or recipient are committed to this repository.

Resend configuration takes precedence over the webhook below. A failure never automatically forwards to another provider, to avoid duplicate messages. A successful Resend response must contain an accepted message ID; complete setup by checking the receiving inbox, not just the HTTP response. Email-service authentication and Vercel environment access are still required to activate delivery.

Set **LEAD_WEBHOOK_URL** in the intended Vercel environment to your existing HTTPS Zapier / Make / form-processing endpoint, then redeploy. Use a private server variable, not a NEXT_PUBLIC variable.

For migration, the server temporarily accepts the existing NEXT_PUBLIC_LEAD_WEBHOOK_URL setting. It is no longer referenced from client code. Remove the old variable after migration; if it was publicly distributed, rotate the webhook URL in the provider before relying on its secrecy.

The endpoint validates and limits the request body, accepts only assessment/contact/waitlist types, rejects cross-origin browser posts, and forwards only permitted fields. It refuses webhook redirects, uses an eight-second timeout and never logs personal data. Successful HTTP acknowledgement from the configured processor is required before the UI shows success.

- Missing configuration: GET reports only acceptingEnquiries: false. Contact and updates pages replace forms with a clear availability message and working service/saved-village links; homepage and saved-page optional capture forms are hidden. POST also returns 503. No webhook value is exposed.
- Processor rejection or timeout: 502, retryable message, form data retained.
- Valid processor acknowledgement: 200, confirmation screen.
- No client-side fire-and-forget, no opaque no-cors delivery assumption.

The webhook must accept JSON and return a successful HTTP status. An HTTP acknowledgement is not proof that a later automation or email completed: verify the received record and downstream actions before accepting real enquiries. Ambiguous network failures can cause a duplicate if retried; durable deduplication belongs in the receiving workflow.

No external form-provider account or credentials were created. Configure rate limiting / abuse protection at the deployment or receiving workflow before promoting website intake. The separate app has its own SQLite database and persistent limits; these do not cover `/api/leads`.

## Privacy

Selected service slugs and allowlisted progress are saved in sessionStorage by default. The optional **Remember my village on this device** checkbox also saves categories and progress in localStorage, restoring them after the tab closes and synchronising open tabs in the same browser. It does not create an account or sync devices. Turning the checkbox off removes the device copy; Clear village removes both copies and Undo restores the previous choice of storage. Failed storage operations show an actionable message. Optional family stage/timing from legacy drafts remain tab-only. Drafts are versioned, bounded and allowlisted when restored. Contact fields and notes are never persisted. Share uses the device's native share sheet where available; copy, download, print and manual text remain available.

App accounts and consented messages are stored on the server; app/API paths are excluded from analytics. See `/app/privacy` and the app runbook.

Only an explicit enquiry submits selections and contact details. Page analytics receive no draft fields. No anonymous localStorage identifier is created. Copy, download and print exports happen locally; the visitor controls their resulting copies.

The privacy page describes current behaviour. Provider identities, processing locations, retention, privacy contact details and legal review still need to be completed before a wider launch. Do not invite sensitive clinical histories through these general enquiry forms.

## Deployment

The end-to-end product and launch review is in [docs/LAUNCH-READINESS-2026-10-08.md](docs/LAUNCH-READINESS-2026-10-08.md). The public website, native guest planner and private account/provider prototype have different release requirements. Do not merge this whole integration branch into the website-only production branch.

GitHub Actions checks the website's tests, types and production build. The integration branch also checks the native app's tests, types, lint and three platform exports when mobile or shared catalogue files change. These workflows do not publish phone builds or establish required branch protection. Keep `mobile-checks.yml` with the native project; the website-only release has just `website-checks.yml`.

The live site currently uses https://your-village-site.vercel.app. Update `lib/site.ts` when the custom domain is connected. Main deploys automatically in the existing Vercel setup; review changes on a branch/preview before merging.

The PostCSS override selects a patched 8.x release while retaining Next 15. Revisit it when Next's own bundled dependency is patched. On 8 October 2026 the dependency lock was updated to sharp 0.35.5 (patched librsvg) and source-map-js 1.2.2. npm audit reported zero vulnerabilities after the update. See docs/WEBSITE-REVIEW-2026-10-08.md for the current review and verification limits.
