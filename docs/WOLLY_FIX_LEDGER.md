# Wolly fix ledger

Append one entry for every regression fix or change to a product definition. Keep symptom, cause, fix, and evidence separate so a deployment is not mistaken for a behavior check.

## 2026-12-31 — Sheep faces opposite its movement

- **Symptom:** Wolly appears to walk backwards; because the direction transform is shared, several side-facing actions can look wrong too.
- **Cause:** Commit `81812f1` changed the common eSheep sprite transform from the previous wall-specific mapping to `scaleX(d)`. The original atlas’s ordinary side-facing frames point left, while `d=1` moves right, so ordinary actions need the opposite horizontal scale. The overlap fixes `841ec7c` and `3c23352` did not change facing.
- **Fix:** Restore `scaleX(-d)` for ordinary side-facing actions and retain the dedicated `scaleX(d)` mapping for wall/climb frames.
- **Local evidence:** `npm run build` passed. A focused Playwright check loaded the original atlas and checked 26 combinations across 13 ordinary actions and both travel directions; each faces the direction of travel.
- **GitHub Pages evidence:** **not verified** for this fix yet.
- **ChatGPT Site evidence:** **not verified** for this fix yet.
- **Regression guard:** Keep the original atlas orientation explicit. Check both left and right movement across ordinary actions and separately check wall/climb orientation; do not infer facing from the overlap scenario.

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
