<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep dated activity calculations in a browser-safe pure module and derive all goal/report values from it; one source prevents divergent progress displays.
- Preserve the existing prototype's local storage and migrate its state additively; this UX revision must not replace existing user data or imply a live community backend.
- Sharing suggestions only prepare an editable draft and never create a post; explicit publication is the consent boundary.
- Use the same post component in the public feed and group feed; moderation and visual treatments must apply to both.
- Keep schedule versions with effective dates on habits; editing or pausing must not rewrite past report denominators.
- Preserve /progress and /library URLs even when navigation labels or visibility change; existing bookmarks remain valid.
- Only untouched new demo state can be replaced during onboarding; saved legacy and user-modified records are always retained.
- Keep the three optional assistant experiences in reusable UI components backed by a typed browser-safe mock service; replacing the service later must not change consent or activity calculations.
- Remove goals and habits with dated tombstones and retain their activity/schedule records; deleting a plan must not rewrite historical reports.
- Accept a suggested goal and its linked scheduled habit in one confirmed state update; previewing or dismissing a suggestion must not save records.
- Reuse HomeEmptyState for a genuinely empty Home and the separate first-visit preview; previewing must not clear or replace saved records.
- Keep report rings and period selectors in ProgressReports and reuse activity-progress calculations; presentation changes must not alter historical data or report rules.
- Keep single-goal guided planning, daily micro-actions, mindfulness/lifestyle suggestions, and progress calculation in src/lib/telmah-journey.ts so a real AI service can replace mock plan generation later without changing UI or storage.
- Keep My Path's empty view and opt-in planner in the progress route; opening or cancelling the planner must not change saved journeys.
- Keep authentication optional: guest and account data use separate browser storage keys, cloud writes wait for a successful account read, and guest-to-account replacement requires explicit confirmation.
