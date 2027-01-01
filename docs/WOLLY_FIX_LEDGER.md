# Wolly fix ledger

Append one entry for every regression fix or change to a product definition. Keep symptom, cause, fix, and evidence separate so a deployment is not mistaken for a behavior check.

## 2027-01-01 — Countdown before every New Year handoff

- **Symptom:** The active country and flag changed at local midnight without a visible countdown.
- **Cause:** Relay rendering only showed the current city banner and had no pre-handoff state.
- **Fix:** Show the upcoming location’s flag, name and country with a one-second 10-to-0 countdown during the final ten seconds. Keep the current Wolly pennant until zero, then switch the banner and pennant with the scheduled handoff.
- **Local evidence:** `npm run build` and `node scripts/build-wolly.mjs` passed; `npm test` passed (19/19). Focused check verified 10, 9, 0 before the first handoff, then the country banner switched at the scheduled start.
- **GitHub Pages evidence:** PR [#86](https://github.com/neomatrix369/neomatrix369.github.io/pull/86) merged at 04:11:02 UTC; Pages workflow run [53086689685](https://github.com/neomatrix369/neomatrix369.github.io/actions/runs/53086689685) completed successfully.
- **ChatGPT Site evidence:** Deployment `appgdep_6b372706db34819193c68a421c232c18` succeeded at 04:09:52 UTC for `https://wolly-winter-desktop.fuzzysloth2048.chatgpt.site/`.
- **Regression guard:** At each handoff, verify the display counts 10 through 0 and updates the country banner and Wolly flag at the exact scheduled start without pausing fireworks.

## 2027-01-01 — Expand New Year relay across useful timezones

- **Request:** Cover useful timezones without stopping at the old 11:00 UTC boundary.
- **Finding:** The relay had a Pago Pago entry, but its exclusive 11:00 UTC end removed the stop that begins at that time. Pago Pago and Alofi are the last inhabited UTC−11 places; UTC−12 Baker and Howland are uninhabited.
- **Fix:** Extend the final window to 12:00 UTC and add supported stops at Fiji, Adelaide, Seoul, Bangkok, Karachi, the Azores/Cape Verde, Nuuk, St. John’s, Bermuda and Kingston alongside New York. Preserve representative timezone handoffs; do not claim unverified public fireworks where no reliable event source was found.
- **Local evidence:** `npm test` passed (19/19); `npm run build` and `node scripts/build-wolly.mjs` passed. Focused schedule check passed for 26 stops, continuous handoffs, Adelaide (+10:30), St. John’s (−3:30), London, Pago Pago/Alofi at 11:00 UTC, and the 12:00 UTC close.
- **GitHub Pages evidence:** PR [#85](https://github.com/neomatrix369/neomatrix369.github.io/pull/85) merged at 03:44:55 UTC; Pages workflow run [53084023875](https://github.com/neomatrix369/neomatrix369.github.io/actions/runs/53084023875) completed successfully.
- **ChatGPT Site evidence:** Published deployment `appgdep_6b372390f9348191802612cc152666a9` succeeded at 03:55:06 UTC for `https://wolly-winter-desktop.fuzzysloth2048.chatgpt.site/`.
- **Regression guard:** Verify all unique offsets, including +10:30 and −3:30; confirm Pago Pago/Alofi becomes active at 11:00 UTC and the relay ends at 12:00 UTC.

## 2026-12-31 — Sheep faces opposite its movement

- **Symptom:** Wolly appears to walk backwards; because the direction transform is shared, several side-facing actions can look wrong too.
- **Cause:** Commit `81812f1` changed the common eSheep sprite transform from the previous wall-specific mapping to `scaleX(d)`. The original atlas’s ordinary side-facing frames point left, while `d=1` moves right, so ordinary actions need the opposite horizontal scale. The overlap fixes `841ec7c` and `3c23352` did not change facing.
- **Fix:** Restore `scaleX(-d)` for ordinary side-facing actions and retain the dedicated `scaleX(d)` mapping for wall/climb frames.
- **Local evidence:** `npm run build` passed. A focused Playwright check loaded the original atlas and checked 26 combinations across 13 ordinary actions and both travel directions; each faces the direction of travel.
- **GitHub Pages evidence:** PR #82 merged and Pages deployment succeeded. Fresh Playwright load confirmed the original atlas, right-facing transform (`horizontalScale: -1`) after `Call Wolly`, and no JavaScript errors: <https://neomatrix369.github.io/pet-wolly/>.
- **ChatGPT Site evidence:** **not verified** for this fix yet.
- **Regression guard:** Keep the original atlas orientation explicit. Check both left and right movement across ordinary actions and separately check wall/climb orientation; do not infer facing from the overlap scenario.

## 2027-01-01 — New Year relay stays on Singapore at UK midnight

- **Symptom:** At 00:04 UTC on 1 January 2027, the relay still showed Singapore instead of London.
- **Cause:** The schedule sorted cities by UTC offset but then stretched the whole 25-hour relay across them in proportion to published fireworks runtimes. Singapore's long reference runtime made its slot last several hours and delayed London well past London's actual local midnight.
- **Fix:** Anchor each city handoff to the UTC instant of its actual local midnight. Keep fireworks continuous between the current city's midnight and the next city's handoff. Keep published runtimes as reference data; do not let them move timezone boundaries.
- **Local evidence:** `npm run build` passed; the exact boundary check passed for all nine visible slots. Playwright with simulated UTC times checked Singapore (16:01), Dubai (20:01), Paris (23:01), London (00:04), and Rio (03:01); each showed the matching city/country label and flag, at least two active fireworks, and no JavaScript errors. The user confirmed the event still ends at 11:00 UTC, exactly when Pago Pago reaches midnight; no American Samoa post-midnight slot is shown.
- **GitHub Pages evidence:** **not verified** for this fix yet.
- **ChatGPT Site evidence:** **not verified** for this fix yet.
- **Regression guard:** Test each exact local-midnight boundary and the 10:00 UTC/11:00 UTC event bounds. At 00:00 UTC, London must be active with a UK flag and continuing fireworks; Singapore must have ended.

## 2027-01-01 — ChatGPT Site stale at London handoff; strengthen display and U.S. coverage

- **Symptom:** The ChatGPT Site still served version 25 from commit `48f1829`, so the corrected local-midnight schedule was absent. U.S. timezones also had no representative mainland relay stops, and fireworks needed more presence.
- **Fix:** Add Guam plus representative U.S. cities for Eastern, Central, Mountain, Pacific, Alaska and Hawaii; increase opening bursts, raise repeated burst frequency, and enlarge/brighten each burst. The UTC end remains 11:00 as requested.
- **Regression guard:** Verify London is active at 00:00–03:00 UTC, Rio ends at New York midnight at 05:00 UTC, and the U.S. flags/labels advance through Honolulu by 11:00 UTC. Both published targets must serve the same built asset hash.
- **Publication status:** GitHub Pages PR #83 carried the local-midnight fix. ChatGPT Site was confirmed on the stale version 25 and requires a new saved version/deployment from the corrected build.

## 2026-12-31 — Sheep overlap when New Year flag is present

- **Symptom:** Sheep sprites overlapped during the black-sheep greeting. The screenshot showed one sheep partly covering the other.
- **Cause:** The New Year flag was appended inside the pet node after the sheep's children. Animation code used `lastElementChild` to find the second sheep prop, so with a flag present it selected the flag instead. The actual sheep prop was not placed or animated correctly.
- **Fix:** Use explicit `.sprite` and `.prop` selectors; initialize the greeting prop's position; keep the greeting separation wide enough for the sprite bounds. Relevant commits: `841ec7c` (spacing) and `3c23352` (flag/prop selection).
- **Local evidence:** `npm run build` passed. Focused browser checks reported 0 px sprite overlap for the black-sheep greeting (about 79 px gap) and for normal two-sheep roaming across 301–302 samples (minimum center distance 120 px).
- **GitHub Pages evidence:** PR #80 (spacing) and PR #81 (selector fix) merged; the deployment workflow succeeded. Target: <https://neomatrix369.github.io/pet-wolly/>.
- **ChatGPT Site evidence:** version 25 published from source commit `48f18293b9453ef433c91d21a42350ff3c13df8a`. The focused live check loaded the original atlas and reported 0 px overlap (about 78.9 px gap) with one flag present.
- **Regression guard:** Do not use positional child lookup for sheep nodes. A pet node may contain decorations, flags, labels or effects in any order; select each semantic child by class. Recheck with a flag present and absent.

## 2026-12-31 — Normal flock spacing

- **Symptom:** A second sheep could walk through Wolly or face the wrong way while meeting.
- **Cause:** The old separation allowance was smaller than the rendered sprite width, and direction changes were not constrained by the greeting layout.
- **Fix:** Increased regular flock separation to 0.75 × the two sprite sizes (120 px for two 80 px sheep) and improved greeting positioning.
- **Evidence:** Local browser sampling across 301–302 frames found no overlap and a 120 px minimum center distance. Both live targets were checked in fresh pages with no JavaScript errors as part of the overlap fix deployment.
- **Regression guard:** A visual check of one screenshot is insufficient; sample ongoing movement and the greeting, because the bug is temporal.

## Entry template

### YYYY-MM-DD — Short symptom

- **Symptom:** What the user could see or hear.
- **Cause:** Evidence-backed root cause; use “unknown” until found.
- **Fix:** Changed files/behavior and commit or PR.
- **Local evidence:** Exact command or browser scenario and result.
- **GitHub Pages evidence:** PR/workflow and fresh-page result, or **not verified**.
- **ChatGPT Site evidence:** publish/version and fresh-page result, or **not verified**.
- **Regression guard:** Contract row and the specific scenario that should be repeated.
