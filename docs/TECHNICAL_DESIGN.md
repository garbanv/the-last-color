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
