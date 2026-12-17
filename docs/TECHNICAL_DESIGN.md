# Technical design

## Milestone 01 · Forest prototype

Run npm run dev. The default route pairs the boy and dog. Append ?hazards to the address to reproduce the original enemy course without the dog. R restarts either route. No new package is required.

- ForestScene retains input, camera, physics and hazard setup. The safe route uses a single 240 px platform with 42 px of clearance. The standing boy is 46 px tall, the crouched body is 28 px and the dog’s body is 26 px. The boy can pass through the dog.
- Cast.ts draws and caches supersampled character textures. The dog starts following beyond 90 px and stops inside 65 px. It can step aside if the boy stops too close. This controller assumes continuous ground, with no pathfinding over gaps.
- Forest.ts paints fixed fog, backlighting, vegetation and terrain on cached layers. Scroll factors supply depth. The canvas fits the available window.
- Strict mode is explicit. The unused local was removed. npm run build passes with the existing Vite chunk size warning. The parasite state mismatch in the isolated hazard course remains deferred.

### Browser checks

Headless Chromium at 960 × 540 and 640 × 360. In the Canvas renderer, moved right to the log, crouched beneath it, released crouch early and verified the body stayed short until clear. Reached the right boundary, jumped onto the log on the return and reached the left boundary. Tested A/D, arrow movement, W, Space, S and Down. Reversed direction repeatedly and restarted three times with R. The dog settled about 64 px away at each boundary. No duplicate animation warnings on restart. Hazard contact paused physics and automatically reset the scene.

The final automatic renderer smoke test passed movement, crouch, jump and restart. [Opening frame](forest-boy.png)

The baseline WebGL run logged temporary context loss and recovery. Software rendering also reported GPU readback stalls. Hardware performance and first-time player interpretation remain unverified. Git metadata is still absent.

## Historical snapshot · Milestone 00

The sections below describe the project before the forest prototype.

## Workspace and toolchain

The supplied directory has a .gitignore and no detected Git repository. Git status and log both failed. Branch, history, remotes and local changes are unknown. No initialization was performed.

Private ESM package vanilla-ts 0.0.0. Node 22.23.1 and npm 10.9.8 were used. npm ls --depth=0 agrees with the lockfile.

| Direct package | Declared | Installed and locked | Role |
| --- | --- | --- | --- |
| phaser | ^4.2.1 | 4.2.1 | Runtime |
| typescript | ~6.0.3 | 6.0.3 | Type checking |
| vite | ^8.3.4 | 8.3.5 | Development and bundling |

Vite declares Node ^20.19.0 or >=22.12.0. Use the existing lockfile and check Phaser examples against installed 4.2.1 types. No engine migration is planned.

TypeScript targets ES2023 with ESNext modules, bundler resolution and no emit. The installed compiler defaults strict to true. The config leaves it implicit, checks unused locals and parameters, and skips library declaration checking. Consider making strict explicit in a separately reviewed configuration change.

## Execution and reuse

- index.html mounts #game. src/main.ts imports style.css and launches one ForestScene using Phaser.AUTO, antialiasing, FIT and centering at 960 × 540. Arcade gravity is 1,100 px/s² downward.
- src/game/ForestScene.ts builds a 2,400 × 540 world, tiled static floor and six raised platforms. The camera follows the boy with 0.08 smoothing and a 180 × 100 dead zone. Reuse these bounds and camera settings as a starting point.
- The scene owns input, movement, rendering, animation selection and collisions. Horizontal acceleration is 1,200 px/s², maximum speed 260 px/s, jump velocity −460 px/s and crouch speed 65 px/s. Standing and crouching bodies measure 22 × 46 and 22 × 28. A clearance test gates standing. Jump input is still accepted while grounded and crouched.
- Bacteria and Parasite extend Arcade Sprite and receive manual updates from the scene. See [creature notes](CREATURE_DESIGN.md). A guarded overlap pauses physics, tints the boy and schedules restart after 700 ms.
- The game generates textures with Phaser Graphics. No external game asset loader is in use. src/assets/{hero.png,vite.svg,typescript.svg}, public/{icons.svg,favicon.svg} and src/counter.ts appear to be unused starter files. CSS still includes #app. Preserve pending review.
- No dog, separate parallax layers, authored lighting system, audio, checkpoints, puzzle controller or automated test script was found.

## Verification

| Check | Result |
| --- | --- |
| npm run build | Failed in tsc with TS6133 at src/game/ForestScene.ts:388:9. The local blocked in canStandUp is never read. The chained Vite step did not run. |
| Local tsc --strict --noUnusedLocals false | Passed as an isolated diagnostic. No configuration edits. |
| Local vite build with a temporary output directory | Passed. Main JS 1,377.76 kB minified, 360.62 kB gzip. Vite warned about chunks over 500 kB and reported that the external output directory would not be emptied. |

No browser playtest or clean dependency installation was performed. Bundle success does not verify runtime behavior.

## Risks and proposed corrections

1. Remove only the unused local after approval and rerun the standard build with all checks enabled.
2. Parasite.update reads parasiteState while lunge and both callbacks write inherited state. Use one field and verify a single attack and recovery cycle per trigger in a separate fix.
3. Boy animation and texture creation lack the enemy texture guards. Check duplicate keys on restart, physics resumption and crouch reset. Repeated attacks may also leave earlier timer handles untracked.
4. Verify gradient rendering under the selected renderer and compare fallback behavior. Check FIT scaling with the padded CSS container. Profile startup before changing bundle configuration.
5. Keep scene composition in ForestScene. Isolate companion behavior in a dedicated Arcade Sprite if approved. Extract player logic only when needed to share behavior or simplify testing.

## Milestone 02 · Living forest changes

Understory.ts manages the companion route’s atmosphere, character contact effects, low trunk jump for the dog, camera offset and zoom. ForestScene adds the trunk collider and assists the boy with a short upward impulse at its edge. Cast.ts adds landing and reversal compression, airborne cape motion and the dog’s play bow. The longer platform retains its original clearance. The shallow water is cosmetic.

Soundscape.ts uses Phaser’s Web Audio context for synthesized ambience and action cues. The scene disconnects its bus and stops both looping sources on shutdown. Browser audio may wait for a user gesture. M stores mute in the game registry for the current session.

Headless Chromium at 960 × 540 with Canvas traversed the low trunk and log in both directions, registered nine simultaneous ripples, and returned both characters to the opening. The automatic renderer test measured nonzero audio after interaction, zero after M and after restarting muted, then nonzero again after unmuting and restarting. The mix still needs listening feedback. Initial autoplay and software GPU readback warnings were observed. npm run build passed with the large chunk warning.

## Milestone 03 · Puzzle verification

The companion world now spans 3,770 px. The isolated hazard world remains 2,400 px. Puzzles.ts owns the sliding stone, two gate colliders, pressure checks and completion effects. Static bodies refresh as their images move. Dog.station temporarily directs the companion to a safe waiting point or the paw plate. Normal following resumes when the boy leaves the interaction. The second latch requires 580 ms of simultaneous contact while the boy crouches still. There is no save data.

Chromium Canvas at 960 × 540 with ?puzzles passed pushing, both jumps, early release and retry, paired activation, crossing, backtracking and R reset. The first jump test exposed a narrow landing window and inconsistent simulated taps. The platform stone was widened and retested using held directions and jump input. WebGL smoke checks covered movement and restart on the default and ?hazards routes. The full puzzle sequence still needs a first-time human playtest. Build passes with the existing Vite chunk warning. Headless checks logged GPU readback stalls and initial audio autoplay warnings.

## Milestone 04 · Infected forest

ForestScene extends the main route to 5,520 px. Forest.ts divides broad layers into textures up to 3,072 px wide. Encounters.ts coordinates the ground parasite at x 4,180, the suspended bat at x 4,960 and local companion movement. Parasite.ts now advances one timed state from the scene update. This supersedes the earlier timer defect. On contact, scene restart places both characters at x 3,780 or x 4,550 for the boy and 75 px behind for the dog. Puzzles.restore opens the gates without replaying their sounds.

At 960 × 540 in Chromium Canvas, the ?encounters route passed both contact retries, the jump and crouch traversal in both directions, return to the puzzle clearing and R reset. The parasite trace showed distinct warning, lunge and recovery phases. The ?hazards course passed a movement and restart smoke test. WebGL loaded the new region, but software rendering stalled during readback. The complete route was not timed on target hardware. Browser warnings included audio autoplay limits. npm run build passed with a large chunk warning. No Git metadata was available.

## Baseline re-verification · 2026-12-15

The working copy was imported into its current workspace from a project that already contained Milestones 00–04. Source and documentation matched the source files exactly; the previous copy was not changed. Git was initialized on `main` with the imported state as baseline commit `8f32b28`. No source, dependency or engine changes were made.

`npm ci` with an isolated npm cache installed 19 packages from the lockfile (Node 22.23.1, npm 10.9.8, Phaser 4.2.1, TypeScript 6.0.3, Vite 8.3.5). The first cache attempt hit a local `EPERM` because of root-owned files in `~/.npm`; the isolated cache avoided it. `npm run build` passed with the existing large-chunk warning: JS 1,406.40 kB (372.34 kB gzip).

Playwright 1.61.1 with headless Chromium 149 at 960 × 540 ran against `npm run preview` of that build. A test-only request rewrite exposed the game instance and, for deterministic timing, selected Phaser’s Canvas renderer; no repository file or runtime dependency was added. The production configuration still uses AUTO.

- WebGL loaded at 960 × 540, displayed the default route and survived three R restarts with one dog and a constant 581 textures. Headless software WebGL reported 41–48 fps but advanced gameplay much slower than wall time; it is unsuitable for timing assertions and logged GPU readback stalls. This check did not navigate into later regions in WebGL.
- Canvas at 60 fps passed 38 default-route checks: movement with arrows and A/D, facing, all three jump bindings, crouch and stand at 28 and 46 px, left boundary, dog follow and settle, lead, look and facing behavior over three reversals, standing block at the low log, crouch traversal under the log with early release held low until clear, three restarts with one dog and no duplicate-key warnings, FIT at 640 × 360, and M mute after audio unlock. No console errors occurred.
- Route checks passed 14 of 14: hazards 2,400 px without the dog, both legacy enemies present, contact death pausing physics and restart at x 100; ?puzzles start at x 2,000 with a closed stone, stone pushing and R reset; ?encounters start at x 3,780 with gates open, parasite contact failure and retry at x 3,780 with gates open and one dog.
- Warnings were the expected AudioContext autoplay restrictions before a gesture and headless GPU readback messages. Audio ran after the click; M toggled the registry mute.
- In Canvas fallback only, each restart left two additional internal TileSprite textures in the manager (UUID keys; 584 to 590 over three restarts). WebGL does not create them. This is a Phaser 4.2.1 renderer-fallback leak and is not hit by the normal WebGL path.

Not repeated in this pass: full gate and pair-plate traversal, complete infected-forest traversal, target-hardware performance and first-time player feedback. The milestone notes above remain their record.

## Pushable elements · 2026-12-16

`Pushable.ts` owns a static-bodied element the boy can shove or drag. It is not clamped to any authored range: before each step it checks the world bounds and every enabled static body in the Arcade world, and it stops flush when the next step would overlap one. The sliding stone therefore rolls past the drawn track mark until it touches the closed gate, a raised platform or another solid element. Pushing works from either side while standing. Holding Down or S (crouch) next to the stone grips it: walking away drags it along at the pace the boy actually moves that frame so the contact gap holds, and walking into it still pushes. Without crouch, walking away leaves it where it is. Other pushables are static bodies too, so they block each other automatically. The boy and dog keep their colliders; only the boy moves the stone. Push speed is 60 px/s, below the 65 px/s crouch speed so the pusher stays in contact. Push texture and slide sound remain in the puzzle callback. While pulling, `Cast.ts`'s `boy_pull_0..15` frames keep the boy facing his walking direction (away from the stone) with both arms reaching back toward it, and the stone is drawn just below the boy's depth so the trailing arms stay visible over the stone face. The pull pose is held on every contact frame, including frames where the stone moves zero distance, so it does not flicker back to the tucked crouch pose. The slide sound only plays on frames that move the stone.

Headless Chromium 149 at 960 × 540 against `npm run dev` with a test-only request rewrite selecting the Canvas renderer and exposing the game instance. 32 of 32 checks passed: initial positions and closed gate body, rightward push and flush contact, crossing the stone to push it left without crouch, crouch-grip pulling right from the stone's right side with the pull pose facing the walking direction, R reset, holding right until the stone passes the old painted track end and stops flush against the gate (stone right 2742, gate left 2742), held input not passing the gate, standing walk-away leaving the stone put, Down crouching, crouch-grip dragging the stone left with the pull pose on every moving frame facing the walking direction (no crouch-pose flicker) and the contact gap staying steady within tolerance, displacement matching the boy's walk, pulling it back to the step position, both jumps to the high plate, raised state with gate opening, sink and disabled body, three restarts with one healthy stone and one dog, and the default route's load, movement and restart with the stone untouched. A 3× device-scale screenshot of the left-side pull confirmed the boy faces away from the stone while both arms trail back onto its face. No console errors. The `?hazards` and `?encounters` routes were re-run separately; see Route regression · 2026-12-17. Headless audio autoplay warnings and the existing Vite large-chunk warning remain. No repository dependency changed (Playwright lived in a temporary folder outside the project).

## Route regression · 2026-12-17

Re-ran the legacy routes after the pull-pose and stone-layering change, using the same headless Chromium 149 Canvas setup at 960 × 540 against `npm run dev`. 20 of 20 checks passed with no console errors or warnings.

- `?hazards`: 2,400 px world, start at x 100 without the dog, both legacy enemies present; rightward movement; crouch to a 28 px body and stand back at 46 px; jump; enemy contact kills, pauses physics and tints the boy; automatic restart at x 100 with physics resumed and both enemies present; three R restarts leave the route healthy.
- `?encounters`: start at trail x 3,780 with one dog, both gates open at y 190 and the puzzle stone restored/sunk; crouch/stand and jump; ground parasite contact fails the attempt and pauses physics, retry restarts at x 3,780 with open gates and one dog; a jump clears the ground parasite, and crouching passes under the dropped hanging bat (bat y 379); standing under the bat fails the attempt and retry restarts at clearing x 4,550 with open gates and one dog; R resets to x 3,780 with gates open and three more R restarts stay healthy.

`npm run build` passed with the existing large-chunk warning. Neither legacy route creates a `Pushable`; the stone exists only on the companion world and is restored sunk on `?encounters`.

## Creative lead playtest · 2026-12-17

The creative lead played `?puzzles` and `?encounters` in the in-app browser after the pull-pose change and reported every checklist item fine: the stone stops at the gate, crouch-grip pulling reads clearly with the boy facing his walking direction and both arms trailing back, the stone can be recovered and used to reach the diamond shelf; the ground parasite's warning and lunge are readable and jumpable, crouching under the dropped bat reads as the solution, retry checkpoints feel fair, and dog behavior and audio raised no concerns. Neither tab logged console errors.

This was a creative-lead acceptance pass, not an uncoached first-time player study. First-time interpretation and target-hardware/audio checks remain open in the roadmap.

## Milestone 05 · Counterweight clearing

Approved as Option A on 2026-12-17. The companion route now spans 7,000 px; this supersedes the 5,520 px extent in Milestone 04. `Encounters.ts` exports `forestEdge = 5520`, fades the blight out over its last 340 px and leaves dog control beyond the edge to `Counterweight.ts`. `Counterweight.ts` reuses `Pushable`, `Gate`, `plateMarker`, `stone` and `mark` from `Puzzles.ts`, plus the existing push/pull textures, slide, release and rustle cues. No new control, package or dependency was added.

- The Counterweight Clearing occupies the stretch after the infected forest. The crouching-figure plate is at x 5,820, the paw plate at x 5,960, the marked stone starts at x 6,090, the carved weight plate is at x 6,320 and the exit gate is at x 6,640. The weight plate accepts the stone when it is within 36 px of centre; the stone still stops only against real solid bodies and stops flush at the closed exit gate (stone centre 6,550, gate left edge 6,602).
- `?clearing` starts the boy at x 5,700 with the earlier gates open and their stone sunk. `?encounters` still starts at trail x 3,780 with the earlier gates restored, and continues through the clearing after both encounters. `?hazards` remains the isolated 2,400 px course. R resets the selected route from the start, clearing included.
- Crouching still on the crouching-figure plate calls the dog to the paw plate and bow. The latch needs 700 ms of simultaneous call, dog on the paw plate and stone on the weight plate; releasing early resets it. On success the exit gate opens, the stone sinks and disables, and a moth glow answers once both friends pass x 6,770. Only the boy can move the stone; the dog has a collider but cannot shove it, and automatically stations behind the stone while the boy works.

### Verification

Headless Chromium 149 at 960 × 540 against `npm run dev`, with the same test-only Canvas renderer rewrite and a temporary Playwright folder outside the repository.

- `?clearing`: 21 of 21 checks passed. Start at x 5,700 on the 7,000 px world with the dog and earlier gates restored; new stone at 6,090 and exit gate closed; crouching alone calls the dog to the paw plate and bow but cannot open the gate without the stone on its plate; pushing shows `boy_push_*` and slides to the gate, stopping flush; crouch-grip pulling shows `boy_pull_*` facing left with flip set and brings the stone back onto the plate (x 6,321, plate tinted); the stone stays put when the boy stops and returns to the crouching-figure plate; early release resets the hold; the co-weight latch opens the gate, sinks and disables the stone, and both friends pass through as the glow triggers (42 moth objects present); R restores the route; dog contact cannot move the stone. No console errors or warnings.
- Regressions: the existing `?puzzles` pushable suite passed 32 of 32; the `?hazards` and `?encounters` suite passed 20 of 20 after updating its expected world width to 7,000; a full default-route run from x 175 passed 13 of 13 through the short trunk, long-log crouch, both earlier puzzles, the parasite jump, the bat crouch, the clearing stone push, co-weight latch and final arrival with no console errors or warnings.
- `npx tsc --noEmit` and `npm run build` passed; Vite reported only the existing large-chunk warning (1,412.37 kB minified, 374.09 kB gzip). Browser check screenshots verified the plates, stone, weight-plate glow, opened gate and clearing backdrop.

Not repeated in the Canvas pass: no uncoached first-time player playtest. The full default-route verification was scripted rather than played by hand.

### Target-hardware WebGL and audio check · 2026-12-17

Re-ran the full default route and the clearing in installed Google Chrome 159.0.8154.59 at 960 × 540 on macOS 26.6.2 (Apple M1, arm64) against `npm run dev`. The test-only request rewrite exposed the game instance but kept production `Phaser.AUTO`; Chrome selected Phaser 4.2.1 `WebGLRenderer` (type 2) on `ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version)`. Playwright and the audio meter lived in the temporary folder outside the repository; no dependency changed.

- Full default route in WebGL: 14 of 14 checks passed from x 175 through the short trunk, long-log crouch, both earlier puzzles, parasite jump, bat crouch, clearing stone push, co-weight latch and arrival beyond the exit gate. No console errors or warnings.
- `?clearing` in WebGL: 13 of 13 checks passed. The idle clearing ran at 60.0 fps over 181 frames (p50 16.7 ms, p95 16.7 ms, max 16.8 ms); pushing the stone to the plate ran at 60.0 fps. Pushing, bow-plate call, co-weight latch, gate opening, stone sink, final glow and arrival matched the Canvas checks. Texture count stayed at 603 across four R restarts, with the boy back at x 5,700, the stone at x 6,090, the gate closed and cleared state reset. M muted the bus, restart stayed muted and silent, and unmuting restored the ambient bed. No console errors or warnings with the autoplay override used by the scripted suites.
- Audio unlock without the override: the AudioContext began `suspended` and resumed to `running` after clicking the canvas, with no errors. Chrome logged the two expected pre-gesture autoplay warnings.
- Objective audio levels through a test-only AudioWorklet tap on the Soundscape bus: ambient peak 0.031 / RMS 0.0072; push phase peak 0.041 / RMS 0.0078; solve and gate opening peak 0.054 / RMS 0.0084; muted peak 0.00001; unmuted ambient peak 0.026 after restart. Zero samples clipped. Bus peaks were roughly −31 to −25 dBFS, leaving large headroom; subjective balance and perceived loudness still need listening judgment.
- A WebGL screenshot confirmed the cleared gate, glowing weight plate, both characters beyond the gate and the completion glow. `npm run build` remained passing with only the existing large-chunk warning.

Still open: human listening of the audio mix and an uncoached first-time player playtest.
