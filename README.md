# CampusExplorer 3D FX

Find a quiet study space on a navigable, schematic 3D map of UCL, King's, Imperial and LSE.

[Watch the 70.9-second demo](https://github.com/neomatrix369/campus-explorer-devday-2026/releases/download/v0.1.0/CampusExplorer-DevDay-demo.mp4) · [View the release](https://github.com/neomatrix369/campus-explorer-devday-2026/releases/tag/v0.1.0)

## What it does

Switch between eight London campuses, preview a time of day, compare estimated study floors, inspect a building, and ask for a recommendation. A guided tour, optional soundscape, photo capture and contact sheet, PDF and GeoJSON exports, and a local map lab support exploration. The light interface follows the [supplied FindUCL reference](design/mockup.png).

The geometry, occupancy, noise, amenities and access hours are **demo estimates**, never live campus data or a confirmed booking. Each campus links to its official university map so students can verify details before travelling.

## Run it

Use Node 22.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If port 3000 is in use, run `PORT=3001 npm run dev` and open port 3001. The app works without an API key. Optionally copy `.env.example` to `.env` and set `AI_API_KEY` and `AI_MODEL` for model-written recommendations. Set `AI_INPUT_USD_PER_M` and `AI_OUTPUT_USD_PER_M` to show a cost estimate from returned token usage; without rates the app labels model cost as unpriced. Keys stay on the server. Tour narration and soundscapes use bundled ElevenLabs audio; replay needs no API key and spends no credits.

```bash
npm test
npm run lint
npm run build
```

### Regenerate audio (optional)

Set `ELEVENLABS_API_KEY` in your local environment, then run:

```bash
node --import tsx scripts/generate-audio.ts
```

This spends ElevenLabs credits to generate six tour narrations and three short sound assets. Unchanged clips are reused using content fingerprints in `public/audio/manifest.json`. The default narrator is George (British); override `ELEVENLABS_VOICE_ID` and `ELEVENLABS_MODEL_ID` if desired. The public app never calls a paid speech API. Missing audio falls back to browser speech or synthesized ambience.

## Use it

**Core journey:** choose UCL Bloomsbury, ask for “quiet seat with charging and water”, inspect the suggested floor in 3D, then open the official campus map to verify details before travelling. Drag to rotate, scroll to zoom, or move the time slider to compare estimates. Requests retain group size, charging, water, start time and session duration; an impossible request returns “No exact match”. Quiet requests include silent floors. Assumed opening hours must cover the full session, but seats are never guaranteed. The Map lab also accepts GeoJSON polygons, building JSON, or a written description for an illustrative three-floor building. Imports stay in browser memory for the session. GeoJSON export preserves imported polygons, courtyard holes and source properties. Imported footprints without study data are excluded from the finder.

**Explore:** London opens a real street map with eight approximate campus markers and a Woolly marker. All 27 bundled campus buildings appear as enlarged 3D miniatures at city scale; select a marker or miniature to zoom in, then select a local-scale building or its list entry to open study details. The miniatures exaggerate size for visibility, and all campus building positions are schematic offsets from each anchor, not surveyed footprints. Press **Fly with Woolly** to watch her cross the city. The animated city hops are illustrative straight-line flights, not walking directions. The map uses OpenFreeMap's OpenStreetMap-based vector tiles and needs internet access; the campus list remains usable if tiles fail. View provides day/dusk/night, trees, surrounding buildings and tour replay controls. Aerial and Street change the camera; Hide panels (or H) clears the view. Floor explorer shows the full rotatable stack and a furnished cutaway with a matching illustrative 2D plan. The Student Centre's authored B1 and B2 levels appear below the street-level rim. Photos captures the view and a day/dusk/night sequence.

### Woolly: desktop to 3D and back

On macOS 12 or newer, start the web app, then run the desktop pet in a second terminal:

```bash
cd native-pet
swift run
```

The sheep downloads its animation from the credited upstream catalog on first launch. It starts at 2× size (80 points for the default sheep); use the menu-bar **Size** menu to choose 1×–4×. If she wanders out of sight, click **🐑 Call Woolly** in the web view or **Call Woolly here** from the menu-bar paw icon; she moves to the centre of your current display and greets you. The web button tells you when the macOS pet is not running. Right-click the sheep or use its menu-bar paw icon and choose **Lead CampusExplorer tour**. It walks toward the centre of the desktop, hops into the 3D scene, and leads the six-stop tour. On exit, the 3D sheep walks away and the desktop pet walks back out. Closing the tour tab also returns the sheep to the desktop. During the tour, **Woolly's quiet pick** finds a study floor and **Surprise me** jumps to another stop. Choose **Exit tour** to bring it back. The menu-bar **Return to desktop** item also restores it. **Find a quiet study spot** in the pet menu opens a recommended place directly. **Hear Woolly sing** plays a short tune from the pet menu or the tour banner. Starting the tour requests gentle music; if a new browser tab blocks autoplay, click **Hear Woolly** once to start the music and tune. Use **Lo-fi/Rain/Sound off** to control the background. Tour voice is separate and has its own mute button. Choose **Woolly says…** from the desktop pet menu or **☁️ Woolly says** in the 3D tour to see a cloud bubble with a playful line read aloud; tour-stop clouds follow the 3D sheep and show the opening sentence of its narration. If the web app runs on another port, use `CAMPUS_URL=http://127.0.0.1:3001 swift run`, replacing 3001 with that port. In a browser without the native app, **🐑 Follow Woolly** runs the same tour.

To start both parts automatically whenever you sign in to macOS, run `npm run woolly:install-login`. It creates two user-level LaunchAgents for the local web bridge and `DesktopPet.app`; see the [startup instructions](docs/SETUP_OPERATIONS.md#start-pet-wolly-at-login-macos) for status, logs and uninstall.

Woolly now acts out the tour: she walks between stops, waves while speaking, grazes when finding a quiet spot, dances when singing, and curls down for a nap when you pause. Her 3D model echoes the desktop pet's pale-gold curly fleece, peach face and legs, and purple side horns; its wool pattern is generated in the browser. She is about sheep height, and the Street camera follows close behind and slightly to one side. She follows the drawn streets, detours around building footprints, then crosses at a doorway into a furnished ground-floor lobby. The tour waits for her to reach each stop before moving on. The building becomes a cutaway so you can watch her inside. Choose **Street** to follow behind her or **Drone** for a moving overhead view; the tour banner also switches between them. Use **Hide panels** to give the moving view more room. These are routes through illustrative campus geometry and schematic interiors, not real-world pedestrian directions or architectural plans. The native desktop sheep also keeps its original roaming animations.

[Watch the sheep-led 3D tour](demo/woolly-3d-tour.mp4). The clip shows the browser half of the handoff; the native desktop pet runs locally on macOS. Browser video capture is silent; play the live app to hear Woolly sing, tour voice, and music.

This build uses a local loopback bridge between the two apps. It does not claim direct OpenAI Dot or Pet account integration; no supported API for Dot activity subscriptions or pet embedding was confirmed for this build.

## Learn more

- [Combined AI Studio prompt](AI_STUDIO_PROMPT.md)
- [Architecture and data limits](docs/ARCHITECTURE_AND_USER_GUIDE.md)
- [Setup, operations and uninstall guide](docs/SETUP_OPERATIONS.md)
- [Woolly code map](docs/WOOLLY_CODE_MAP.md)
- [Asset and code credits](docs/CREDITS.md)
- [Under-90-second demo storyboard](demo-video/storyboard.json)
- Official maps: [UCL](https://maps.ucl.ac.uk/downloads/), [King's Strand](https://www.kcl.ac.uk/assets/pdf24/strand-campus-map-2025.pdf), [Imperial](https://www.imperial.ac.uk/study/visit/undergraduate/open-days/campus-map/), [LSE](https://www.lse.ac.uk/lse-information/campus-map)

Built with Codex at the DevDay Exchange London Community Hackathon on 1 November 2026. One concrete Codex contribution: it implemented the floor-ranking fallback and the schematic PDF/GeoJSON export path, then verified them with sixteen logic tests and browser journeys at 1280 px and 390 px. See `src/utils/campusLogic.ts`, `src/utils/mapExports.ts`, and `scripts/ui-qa.mjs`.

## Wolly winter desktop

[Play Wolly](https://neomatrix369.github.io/pet-wolly/) or run `npx vite` and open `/wolly.html`. Tap Wolly to hop, drag or toss Wolly, move a title bar, or resize from the lower right. Demo runs through 31 scenes and returns to roaming. Escape stops the show. Tricks includes Penguin, which lasts 14 seconds. Shuffle changes an untouched window. Music and effects have separate controls.

Run `node scripts/build-wolly.mjs` after the main build to produce the standalone `dist/pet-wolly/` directory. Publish only that folder. The standalone page bundles the same eSheep64 animation catalog and sprite sheet used by the desktop pet, credited to LiL_Stenly; playback no longer depends on a runtime catalog request. The browser approximates the Mac behaviour with its own physics, timings and random choices. It uses no macOS services. The Christmas countdown is seasonal; the worldwide New Year relay has its own UTC event window. See the [Wolly site contract](docs/WOLLY_SITE_CONTRACT.md) for the current behavior definitions and cross-checks, and the [fix ledger](docs/WOLLY_FIX_LEDGER.md) for evidence-backed regression fixes.

During free play, untouched windows can glide and temporary windows can appear or close. Interacting with a window keeps it in place. Reduced motion disables automatic window movement and the constellation and snowflake effects. Andy Tyler’s film and the rotating community shout-outs open automatically. Press Play if the X player stays paused. Panels restores the window positions. Reset preserves the film player. Use the arrows to browse the credits or click a name to open its event listing.

Loop MP4 plays a local video on repeat in the film window. The file stays on your device. Select Show tweet to return to the embedded X player, which handles its own playback.
The film window fits the full X video and its controls as you resize it. Andy’s post opens from the link above the film.
Tap empty sky for fireworks. Big Ben follows London time. Snow, the aurora, wheel lights, double-deckers and Thames reflections animate unless reduced motion is enabled.
Watch the London Eye cabins stay upright as the wheel turns. Cottage windows and distant lights brighten and fade independently.
Follow the passenger ferry on the Thames. Look for silhouettes passing behind warm windows and twinkling trees in both the skyline and London.png.

Click or tap the desktop to start the US Army Chorus. The playlist cycles through [Silent Night](https://commons.wikimedia.org/wiki/File:Silent_Night_(choral).ogg), [Hark! The Herald Angels Sing](https://commons.wikimedia.org/wiki/File:U.S._Army_Band_-_Hark!_The_Herald_Angels_Sing.ogg), [Joy to the World](https://commons.wikimedia.org/wiki/File:Joy_To_The_World.ogg), [Good King Wenceslas](https://commons.wikimedia.org/wiki/File:U.S._Army_Band_-_Good_King_Wenceslaus.ogg) and [Here We Come A-Wassailing](https://commons.wikimedia.org/wiki/File:U.S._Army_Band_-_Here_We_Come_A-wassailing.ogg). Recordings from Christmas With The Chorus are public domain in the US. Silent Night includes added bells. Use Choir to pause or resume, ⏭ to skip and the slider to adjust all five songs (8% by default). The choir sounds slightly left of centre. Gold notes above St Paul’s follow the singing and disappear when muted or paused. Sound separately controls the ferry horn, bus beeps, bells, fireworks and pet sounds. Gold sound waves follow the bridge bus’s double beep. Blue waves spread from the ferry’s horn. Muting Sound or choosing reduced motion hides both effects.

Wolly wears lights and a bell in December. The garland and animated tree bulbs fade from January 1 to January 6 London time. The original winter artwork remains. Reduced motion stops the moving sky and decorative lighting effects.
Sound includes waves and a horn as the ferry leaves. Choose Tricks → Black sheep to see the original two-sheep greeting and blush. Add sheep creates a separate roaming companion.

The Community window rotates through event credits and short thank-you quotes from London and Paris. Select a quote to open its original X post, or use the arrows to browse.

Making Wolly rotates through the tools, artwork, sound and release process. Use its arrows to browse or View code to open the [browser source](https://github.com/neomatrix369/neomatrix369.github.io/tree/main/pet-wolly/source). Panels restores the window after minimising it.

### Wolly’s guided moments

Use **Tour** for a guided walk with Back, Next, Pause and End. **Cute things** plays a short sequence of sheep actions. Both return to free play when finished. Sound must be enabled and the browser must have received a user interaction.

The sheep action recordings come from [gSheep Yellow / Yogurt by Oliver B.](https://github.com/Adrianotiger/desktopPet/blob/master/Pets/yellow_sheep/animations.xml). Vocal bleats are synthesized in the browser. The choir starts at the volume shown on the slider and briefly recedes during sheep sounds. Browsers do not expose the operating system’s speaker volume.

Holiday visitors cross the scene occasionally. The Three Kings pause beneath the three named stars of [Orion’s Belt](https://www.mos.org/article/getting-know-orion-belt), and named Codex pet cameos fly by.

The guided Tour now demonstrates window movement, resizing, minimising and closing, sheep physics and tricks, visitors, sound, and the pinned panels. Its spotlight follows the subject. Use the voice toggle, arrow keys, Space or Escape to control the walkthrough. The penguin scales with Wolly. Codex cameos use the [official Codex sprite sheet](https://persistent.oaistatic.com/codex/pets/v1/codex-spritesheet-v4.webp) and its companion sheets served by OpenAI.

When Sound is enabled and the page is active, a synthesized Westminster chime and the number of London-hour strikes play on the hour, followed by a quiet church bell. Tour includes a short preview. The sound is a browser synthesis, not a recording of the real bells. See [UK Parliament](https://www.parliament.uk/about/living-heritage/building/palace/big-ben/facts-figures/) for the real bells.

### Worldwide New Year fireworks relay

Between 10:00 UTC 31 December 2026 and 11:00 UTC 1 January 2027, the site runs a continuous fireworks relay. Representative locations are ordered by their actual local midnight, from Kiritimati through London, Rio and U.S. time zones. Taipei and Singapore share the UTC+8 stop. U.S. stops cover Guam, Eastern, Central, Mountain, Pacific, Alaska and Hawaii. London is active from 00:00–03:00 UTC; Rio follows until New York reaches midnight at 05:00 UTC. Fireworks continue between handoffs with a denser, larger display. Wolly carries the active country's flag on a small back pennant. Published show runtimes remain reference data and do not shift time-zone handoffs. The relay ends at 11:00 UTC as Pago Pago reaches midnight, so it does not show a post-midnight American Samoa segment. Reference runtimes and links are in `src/wollyNewYearData.ts`.
