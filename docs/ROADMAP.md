# Production roadmap

## Milestone 00 · Inspection and documentation

Source, installed dependencies and build pipeline inspected. The [technical baseline](TECHNICAL_DESIGN.md) records the failed build and independent diagnostics. The working copy is now under Git on `main`; see the [re-verification record](TECHNICAL_DESIGN.md). No gameplay code or canon was changed in this baseline pass.

## Milestone 01 · Playable forest prototype

**Approved and playable. First-time player feedback pending.** Demonstrate that controlling the boy feels responsive and that his dog reads as a familiar companion throughout one short forest route. This is a relationship and traversal test. The 15–20 minute target applies to the later demo.

### Implementation order

1. **Establish a baseline.** Confirm version control and permission for the one-line build fix. Run npm run build. In a browser record movement, crouch clearance, enemy contact and restart behavior before altering the scene.
2. **Prepare a safe route.** Reuse the ground, bounds and follow camera. Preserve the existing hazard setup for regression checks. Provide a hazard-free test configuration with a continuous ground path and an optional low platform so the dog can stay on the ground.
3. **Update the boy study.** Retain existing inputs, movement and body dimensions. Review the cap, eyes, shorts, boots and torn cape in all six states against [character direction](CHARACTER_DESIGN.md).
4. **Introduce the dog.** Prototype a black Shepherd with ground collision, idle, walk and trot. Follow at a comfortable distance, slow near the boy and turn when he reverses. Test different start and stop distances to avoid pacing. Keep the boy free to pass.
5. **Stage the forest.** Separate distant terrain, canopy and near foliage using Phaser scroll factors. Add restrained fog and backlighting. Check both silhouettes during camera movement.
6. **Playtest and review.** Record failures and capture feedback on the relationship. Present the playable route for review before adding scope.

### Acceptance checks · see [test results](TECHNICAL_DESIGN.md)

- The standard build passes with unused checks enabled. Record browser, viewport and console warnings.
- Traverse the route in both directions using each keyboard layout. Jump, land, crouch and stand in open space. Verify that a low ceiling prevents standing until clear.
- Stop abruptly, reverse three times and sprint to each boundary. The dog catches up, settles without oscillation, never blocks the boy and stays visible or promptly rejoins on screen.
- Take the optional platform while the dog stays below. Both reach the far end without a reset, visible teleport or stuck companion.
- Restart three times. Verify responsive input, active physics, one dog and no duplicate texture or animation warnings. Recheck hazard contact separately in the preserved setup.
- At native and reduced size, identify eyes, cape, ears, tail and landing edges through fog. Ask a new player to describe the relationship after an unprompted playthrough.

### Deferred

No story event, companion command system, combat expansion, new enemy, authored puzzle chain or final art pipeline is required for this proposal. Track the existing parasite defect separately.

## After prototype review · Proposed

Use playtest results to select a puzzle and a representative encounter. Agree on the demo’s narrative boundaries before sequencing content. Build and time a full route with first-time players, then refine pacing, sound, lighting, accessibility and performance toward the polished 15–20 minute demo.

## Milestone 02 · The Living Forest

Playable for review. Try crouching near the dog at the start, running over the short trunk, crawling beneath the longer log and crossing the stream. Return the same way. Check the [play bow](play-bow.png) and [waterfall view](stream.png). Listen for sound transitions between ground, wood and water.

This is an atmospheric pass on the existing short route. Review motion, audio mix and emotional readability before advancing to environmental puzzles. No canonical story event is staged.

## Milestone 03 · Environmental puzzles

Playable after the stream or via ?puzzles. See the [suspended platform](raised-plate.png) and [paired plates](paired-plates.png). Test whether players understand pushing, recognize the linked symbols and discover the crouch interaction. The gate designs remain provisional. Creative lead acceptance passed 2026-12-17, including crouch-grip pulling and recovery of the stone from the gate; uncoached first-time player testing remains open. Review before adding further threats or story beats.

## Milestone 04 · Parasites and infected creatures

Playable after the two puzzles or via ?encounters. Review the [creature studies](CREATURE_DESIGN.md), timing and companion behavior before approving subsequent narrative work. The kidnapping is outside this milestone. Creative lead acceptance passed 2026-12-17 for the ground parasite warning/lunge, the crouching bat passage, both retry checkpoints, companion behavior and audio; uncoached first-time player testing remains open.

## Milestone 05 · The Counterweight Clearing

Playable after the infected forest or via ?clearing. Approved as a story-neutral cooperative puzzle combining the pushable stone with the dog’s paw-plate behavior: push or pull the marked stone onto the carved weight plate, then crouch on the crouching-figure plate so the dog takes the paw plate; both weights raise the exit gate and the stone sinks. Reuses the existing stone, gate, symbols, lighting, camera and companion systems with no new controls, enemies or narrative claims. See the [verification notes](TECHNICAL_DESIGN.md). Hardware WebGL, performance and objective audio levels passed on 2026-12-17 on the available Apple M1 Chrome target; uncoached first-time player testing, human listening of the audio mix and broader hardware coverage remain open. Use the [playtest observation sheet](PLAYTEST_M05.md) to record those open human checks.

## Working documents (unapproved)

Nothing in this section is approved canon or scope.

- [Milestone 05 playtest · observation sheet](PLAYTEST_M05.md)
- [Milestone 06 scope proposal · "The Capture" (draft)](MILESTONE_06_PROPOSAL.md) — requires creative-lead decisions before implementation.
