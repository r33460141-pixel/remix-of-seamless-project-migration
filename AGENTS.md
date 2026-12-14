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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Migrated game architecture
- Keep Classic simulation and rules in `src/game` and Backrooms simulation and rules in `src/backrooms`; rendering consumes those modules to preserve the source behavior.
- Mount both game routes with `ssr: false`, since canvas and input modules require a browser.
- Use the generated Lovable Cloud browser client for Backrooms broadcast and presence; room codes identify ephemeral public sessions without accounts.
- Preserve the source device-only leaderboard and control preferences; do not turn them into shared rankings or account requirements during migration.
- Reuse the dev-only `window.__game` and `window.__backrooms` hooks for simulation checks; never enable them in production.
- Keep migration coverage and external blockers in `.lovable/migrate-external-project/ledger.json`; never treat source ledger attestations as target verification.
- Preserve uploaded animation clip and node names during meshopt optimization, and configure the local MeshoptDecoder for GLTFLoader calls so optimized rigs load without external decoders.
- Clark uses one supplied animated GLB for running and a frozen first-frame standing pose, eliminating a dependency on an unavailable static USDZ rig.
- Keep Backrooms time-limit validation and countdown in `src/backrooms/timer.ts`; sessions and host snapshots carry the chosen limit so phase thresholds, lighting and every player's countdown share five equal intervals.

- Keep player-shot hit detection and five-second wall-clock stun rules in `src/backrooms/rules.ts`; scoped room events reach the victim directly, and the screen overlay reads the same stun deadline to stay synchronized even at low frame rates.
- Keep prediction parsing and absolute-error ranking in `src/game/leaderboard.ts`, shared by both modes; preserve the Classic device key and separate Backrooms boards by level for comparable missions.
- Freeze Backrooms prediction and elapsed baseline on entry, preserve them on resume, and capture results on successful completion; require a fresh briefing for each level so countdown time is never mistaken for completion time.

- Advance Backrooms through `advanceSession` in `src/backrooms/rules.ts`, which splits a slow frame into short steps, so the mission clock and movement keep real-time pace at low frame rates.
- Preload models and item thumbnails during the briefing and precompile hidden characters once loaded, so nothing is fetched, parsed or compiled at the moment it first appears in play.

- Keep lobby vent bounds, height, key placement and the supplied pitfall door coordinates in `src/backrooms/uploaded-map.ts`; both collision and rendering consume them so the elevated room and escape interaction agree.
- Backrooms is weapon-free: never spawn or expose gun/ammo items, load their media, or subscribe the game UI to legacy shot/hit actions; keep fists, objectives and ladder rungs available. Legacy simulation helpers remain isolated for compatibility tests.
- Mode cover artwork is imported through descriptive CDN asset pointers in the home chooser, so regenerated images can replace covers without altering game simulation.
