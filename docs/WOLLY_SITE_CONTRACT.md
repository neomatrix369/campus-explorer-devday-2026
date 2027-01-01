# Wolly site contract

This is the cross-check for changes to the browser Wolly experience. It records what the site is meant to do, what must not regress, and what evidence is needed before a change is called complete. Update it when a user-visible definition changes; add a dated entry to [the fix ledger](WOLLY_FIX_LEDGER.md) for each bug fix.

## Source of truth

- Browser entry and animation: `src/wolly.ts`
- Sprite clips and sheep-specific animation: `src/wollySprites.ts`
- Main scene styling: `src/wolly.css`
- Seasonal New Year schedule and country data: `src/wollyNewYearData.ts`
- New Year timing and fireworks: `src/wollyNewYear.ts`
- Country flag placement: `src/wollyNewYearFlag.ts`
- Tours and visitor effects: `src/wollyTour.ts`, `src/wollyVisitors.ts`
- Standalone build: `scripts/build-wolly.mjs`
- User-facing setup and controls: `README.md` → “Wolly winter desktop”

If implementation and this contract disagree, inspect the running app and source, then update whichever is wrong. Do not treat a source file's existence as proof that its behavior is wired into the live page.

## Product definitions and invariants

| Area | Definition that changes must preserve | Cross-check |
|---|---|---|
| Sheep identity | Wolly uses the original eSheep64 sprite sheet and animation clips. New effects may decorate the sprite, but must not replace its defining pixel-art silhouette, pale-gold fleece, peach face/legs and purple curl. | Confirm the original atlas is loaded in each target; compare action frames at native pixel scale and verify every animated sheep uses a `.sprite` child. |
| Facing and movement | The original eSheep side-facing frames point left, so normal travel mirrors them when moving right. Walking direction, sprite facing and movement direction agree. Climbing and upside-down walking use their dedicated clip orientation without tearing or stalling. Motion remains smooth in free play and Demo. | Observe left/right walks, both climb directions, ceiling travel, turns and falls at normal speed; check console and animation state. |
| Sheep spacing | Independently moving sheep do not overlap. The black-sheep greeting uses the existing sprites, approaches face-to-face, pauses/blushes naturally, then separates. A flag or decoration must never be mistaken for a sheep prop. | Check normal flock spacing and the black-sheep greeting. Include the New Year flag and verify the prop stays separate from `.sprite` and `.prop`. |
| Physical world | Page edges and visible window ledges are surfaces. Wolly walks on ledges, climbs, falls when a support moves/closes, reacts to the cursor, and can be dragged/tossed. | Move, resize, minimize and close a supporting window while Wolly is on it; drag and release Wolly; inspect edge landings. |
| Play modes | Demo intentionally shows a broad set of actions and returns to roaming. Tour explains the site in a useful sequence. Cute things shows short sheep actions and sheep sounds. Free play chooses varied natural activities. | Run each control from a fresh page, finish/stop it, and confirm free play resumes without stuck overlays or timers. |
| Windows | Windows can be focused, dragged, resized, minimized, restored and closed. Wolly can use them as platforms. Ordinary startup keeps the useful panels open and the less-used panels minimized. | Exercise window controls and z-order; confirm a reduced starter layout at desktop and mobile sizes; use Panels to restore minimized panels. |
| Film and community | The film/tweet panel stays available and fits its content. Community kudos rotate in a readable window. Making Wolly rotates current tools, models, effort and code link information. | Check panel clipping at desktop/mobile widths, rotation, controls and links. Video playback/replay is governed by the media provider; do not claim automatic replay unless observed. |
| Sound | Music and effects have separate controls. Choral carol recordings start at the soft 8% slider setting. There is no separate added choir-voice layer. Sheep and vehicle actions may have effects; water is faint, boat horn is audible, and window open/close is silent. Browser output volume cannot reveal the device's master volume. | Verify slider default and gain, music/effects mute independently, boat/bus sound and visible horn waves, soft water, sheep actions, and no window transition sound. |
| Living London | The river, boat/wake, bus, clock hand, London Eye, stars/moon, city glow, house-window light/shadow, and tree bulbs have their requested motion. The moon/sky drift is slow (about one fifth of its earlier speed). | Observe each effect long enough to see a change; check house panes, tree bulbs, bus and boat independently. Repeat with reduced motion. |
| Seasonal visitors and effects | Holiday visitors and decorations appear only in their intended seasonal/contextual states. Penguin is a temporary costume at a readable size; Santa, reindeer, Three Kings and Codex pets remain recognizable and named where specified. | Trigger each visitor/transform and check scale, timing, labels, collisions and return to the normal sheep. |
| New Year relay | The 2026–27 relay covers 10:00 UTC 31 Dec 2026 through 12:00 UTC 1 Jan 2027. Stops follow each selected location’s actual local midnight, with continuous high-intensity fireworks and matching flag(s) on Wolly. In the final 10 seconds before every handoff, show a visible 10-to-0 countdown for the upcoming location; at zero, swap the banner and Wolly’s pennant to that location. It includes representative Pacific, Asia, Europe, Atlantic and Americas locations; preserve half-hour offsets Adelaide (+10:30) and St. John’s (−3:30). Pago Pago and Alofi are the last inhabited UTC−11 locations; Baker and Howland at UTC−12 are uninhabited, so the final hour is a closing display. Show runtimes are reference data and must not delay timezone handoffs. Outside the event, the Christmas countdown is hidden except in its late-October-to-December season. | Check each distinct offset and exact handoff, including 10:00 start, London at 00:00, Rio at 03:00, St. John’s at 03:30, Bermuda at 04:00, Pago Pago/Alofi at 11:00, and relay end at 12:00 UTC. Check each 10-to-0 countdown, banner/flag switch at zero, and continuous fireworks at handoff. |
| Deployment parity | GitHub Pages at `/pet-wolly/` and the ChatGPT Site should serve the same current behavior and sprite assets. A local source fix is not complete until both published targets are checked. | Record source commit, Pages PR/workflow, ChatGPT Site publish/version, build result, and fresh-page checks for both URLs. |

## Change completion checklist

Before merging or publishing a Wolly change:

1. Identify the contract row(s) affected and preserve all other rows.
2. Build the standalone output with `node scripts/build-wolly.mjs` after source changes.
3. Run the focused check for the changed behavior, then inspect the whole page at desktop and mobile widths for console errors, clipping, overlap and control regressions.
4. Check the two live targets after deployment, using fresh loads; record the result and source/deployment identifiers in the fix ledger.
5. If a check was not performed, mark it **not verified**. Never use “done” as a substitute for evidence.

## Evidence status

The contract is the intended behavior. The ledger records concrete evidence and identifies which target was checked. Older feature notes in README or PROGRESS are historical and should not be treated as proof that the current live targets still pass. A regression check is current only when it names a fresh-page run against the current deployment; source-only checks do not establish live parity.
