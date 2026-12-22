# Milestone 06 · Scope proposal — "The Capture" (working title)

**Status:** unapproved draft for creative-lead review · 2026-12-22. This document records a proposal, not canon, approved scope or observed behavior. Do not implement it until the creative lead records decisions on the questions below. Existing Milestones 01–05 and the playable routes remain unchanged.

## Starting point

The default companion route is 7,000 px long and runs through the forest opening, the living stream, both earlier gate puzzles, the ground-parasite and bat encounters, and the Counterweight Clearing. It has been verified through arrival, including hardware WebGL/performance and objective audio checks. The open items are an uncoached first-time player playtest, human listening of the mix and broader hardware coverage (see [the M05 playtest sheet](PLAYTEST_M05.md)).

What the project does not yet have, relative to the 15–20 minute demo target in the [GDD](GDD.md):

- no staged story beat from the approved canon;
- no agreed demo beginning, ending or place in the full story;
- no playable search after the dog is taken;
- no in-game start/control/pause framing or completed accessibility/audio options;
- no timing of the full route with first-time players.

The canon states that an evil parasite kidnaps the dog and that the boy searches for him. The exact circumstances, the parasite's identity and motives, the meaning of color, the sacrifice and the demo's place in the full story are explicitly reserved for the creative lead ([Narrative design](NARRATIVE_DESIGN.md)). Existing ground-parasite and bat encounters are experimental creatures and do not identify the kidnapper ([Creature design](CREATURE_DESIGN.md)).

## Why a story beat is the proposed next step

Milestone 05 ends with the boy and dog together after a cooperative puzzle. A dialogue-free capture immediately after that would turn the approved premise — the search for a stolen best friend — into playable events. It gives the route a destination beyond another gate and tests whether the companionship established earlier makes the separation land emotionally. It can stay small: one new region, one scripted sequence and existing controls.

The alternative is to stay story-neutral and work on framing and readability first. Both paths are laid out below; the drift of this document is toward the capture because it is the missing canon beat with the clearest scope boundary.

## Recommended proposal · M06 "The Capture"

**One-line scope:** a short playable epilogue after the Counterweight Clearing in which the dog is taken from the boy, told without dialogue and using only the existing movement controls plus one scripted story sequence.

This is a proposal, not an approved storyboard. Every staging detail below is a suggested default for the creative lead to accept, change or reject.

### What is in scope (if approved)

- **One new region** beyond the clearing, roughly 1,300–1,600 px, extending the world from 7,000 px to roughly 8,400–8,600 px. It uses the established rainforest visual language. It does not assign a new meaning to color.
- **Playable approach** on continuous ground using existing left/right movement, jump and crouch as needed. No new control, attack, inventory, dialogue or exposition. The exact lead-up (a quiet walk, a lure, a brief obstacle or a non-fatal threat) is decision D2/D3 below.
- **One scripted capture sequence** at the end of the region:
  - an environmental disturbance draws the dog ahead or away;
  - a parasite presence takes the dog and withdraws through a barrier;
  - the boy is left behind, unable to follow in time.
- **One short aftermath beat** in which the boy is alone, followed by the end of this slice. Whether this uses a brief fade, a simple end-of-slice card or no card is decision D4. This is not proposed as the ending of the full story.
- **A new test start `?capture`** at the threshold of the new region with earlier gates open and the Counterweight Clearing restored to its solved/sunk state. R restarts the selected route.
- **Placeholder-friendly art and audio:** generated silhouettes and a small number of cues consistent with the existing Canvas textures and Soundscape. Final character/creature/background art is out of scope unless separately approved.
- **Preserve every existing route and mode:** default companion route, `?hazards`, `?puzzles`, `?encounters` and `?clearing` keep their current behavior and tests. The existing enemy classes are not renamed or canonized by this milestone.

### Suggested staging (replaceable by the creative lead)

1. After the Counterweight Clearing's completion glow, the boy and dog walk right into a quiet, enclosed grove (the new region).
2. The atmosphere narrows: mist, stillness and a change in the ambient bed; no text.
3. The dog notices something ahead — ears alert, a few steps ahead — and is drawn toward a gap/root/strand of dark growth. The boy can follow with normal movement.
4. A parasite shape takes the dog through the gap/into the growth before the boy arrives. The dog disappears from play; the gap closes or pulls out of reach; the boy cannot follow.
5. Hold on the boy alone for a short beat. No death, combat or failure state is shown. The slice ends (placeholder fade/card) and R remains available.

The suggested capture agent is a silhouette consistent with the parasite/dark-growth language, **not** an existing ground parasite or bat unless the creative lead explicitly makes that identification. It does not establish the parasite's origin or motive.

### Out of scope

- The rescue, the sacrifice, the boy's death or any ending of the full demo.
- Naming or explaining the parasite, its origins or motives, or the meaning of color.
- Dialogue, narration, cutscene subtitles or text exposition beyond an optional neutral end-of-slice card.
- Combat, a new control scheme, a chase fail state, new persistent enemy behaviors or a new enemy roster.
- Final production art, character rigs, voice/music production or a final audio mix.
- A full 15–20 minute demo, full menu system or backend/save data.
- Any change to `?hazards` or the existing puzzle/encounter rules.

### Decisions required before implementation

Each answer becomes part of the approved milestone record. Suggested defaults are listed only to make the proposal concrete.

| ID | Decision | Suggested default | Creative-lead answer |
| --- | --- | --- | --- |
| D1 | **Demo boundary:** Is the capture part of the 15–20 minute demo? Where does this milestone end — at the capture, after a short lone beat, or later? | The milestone ends shortly after the capture; it is not the demo or story ending. | |
| D2 | **Agent and staging:** Is the capture shown on screen? Is the parasite presence a placeholder silhouette, an existing creature or a new approved form? Is the dog lured, taken by force, or both? Does the boy witness it or arrive after? | Shown on screen; placeholder parasite silhouette; dog is lured ahead and taken before the boy reaches him; the boy witnesses it from a short distance. | |
| D3 | **Player agency and failure:** Can the boy intervene or fail? Does contact/timeout cause a restart with the usual test semantics, or is the capture a non-fail scripted beat? Can R still be pressed at any time? | Non-fail scripted beat; player keeps normal movement during the approach; no death or restart caused by the capture; R still resets the selected route. | |
| D4 | **Aftermath:** What happens in the first moments after the dog is gone? Is the dog hidden, removed from play, or shown at the barrier? Does the boy walk alone briefly? Is there a neutral end-of-slice card, fade or nothing? | Dog is removed from play through the barrier; brief lone beat with camera held; neutral fade or end-of-slice placeholder, no narrative text. | |
| D5 | **Region look and length:** What environment should the new region use (same rainforest palette, denser growth, time-of-day change, etc.), and how long should it be? | Existing mist/frond/forest language with denser growth; about 1,400 px; no new color symbolism. | |
| D6 | **Restart and test start:** Where does `?capture` begin, what state are earlier puzzles/clearing restored to, and does R reset to that start or to the beginning of the default route? | `?capture` starts at x 7,000 with earlier gates open and the Counterweight stone sunk/disabled; R restarts `?capture` at that start; default route R still restarts at its usual point. | |
| D7 | **Asset fidelity:** Are generated placeholder shapes/cues acceptable for this milestone? | Yes; final art and music are later. | |
| D8 | **If not approved:** Choose a story-neutral fallback below, or stop after M05 and return with revised story direction. | Run the M05 playtest first; choose fallback only if capture is premature. | |

## Draft acceptance checks (if approved)

- The default route reaches the new region after the Counterweight Clearing without editing existing puzzle/encounter behavior; `?capture` starts at the agreed point with prior state restored.
- Using only the existing movement controls, a player can traverse the new region and observe the capture sequence. No new control, attack, dialogue or failure rule exists.
- The capture is readable without sound and without text: participants can say in their own words that the dog was taken, not that he teleported, glitched or wandered off. This requires a post-implementation playtest with new participants and is not proven by scripted checks.
- The dog starts the sequence visibly with the boy, leaves through the agreed barrier/cue, disappears cleanly with no leftover sprite, collider or continued follow/station behavior, and remains gone after the sequence until restart.
- The boy remains controllable during the approach and aftermath; camera, collisions and controls do not block or trap the boy at the capture point.
- R and repeated restarts stay healthy in both the default route and `?capture`; earlier routes and `?clearing` regressions pass.
- `?hazards` and existing puzzle/encounter modes remain unchanged. No dependency, engine or backend change is required.
- `npx tsc --noEmit` and `npm run build` pass; only the existing Vite large-chunk warning remains. Canvas timing checks and hardware WebGL checks report no console errors or warnings; audio has no clipped samples in the objective meter check.
- The implementation records browser steps, results and any skipped checks in `docs/TECHNICAL_DESIGN.md`, and the approved decision list above is copied into the milestone record before coding starts.

## Suggested technical approach (not a commitment)

- Add `src/game/Capture.ts` as a focused controller owning the new region's sequence, capture agent placeholder, cues and completed state. Keep puzzle/gate code in `Puzzles.ts`/`Counterweight.ts`.
- Extend `worldEnd` and the new region's scenery; avoid duplicating the Forest/Counterweight visuals where existing textures can be reused.
- Add a small `Counterweight.restore()` path (open the exit gate, sink/disable its stone, mark solved/arrived as needed without replaying completion audio/moths) so `?capture` can start with the prior clearing complete. Add a regression test for it.
- Extend `Dog` only with the minimum scripted movement/visibility hooks needed for the capture; keep normal follow and `station` behavior unchanged for earlier routes.
- Add `?capture` to the scene's URL start modes and preserve `?clearing`, `?encounters`, `?puzzles`, `?hazards`.
- Use temporary Playwright checks outside the repository as before; no package or lockfile change.

## Risks and open concerns

- **Canon leakage.** Any visible detail of the parasite, the dog's removal or the aftermath can become implicit story information. Keep placeholders neutral and do not use reserved explanations without explicit approval.
- **Emotional readability without dialogue.** The beat depends on timing, staging and audio. If the dog simply vanishes after a fade, it may read as a bug. A small uncoached comprehension test is essential before acceptance.
- **Scope creep into the full demo.** The capture is one beat, not the search or ending. Add follow-up regions and systems in separate approved milestones.
- **Audio balance.** The objective check showed large headroom and no clipping; the capture cue and the quieter aftermath should be checked by ear, not only by meter.
- **Existing story chronology.** The capturing milestone does not establish where the demo starts/ends or whether these prototype puzzles are in the final demo sequence. Those remain creative-lead decisions.

## Story-neutral fallbacks

### Option B · M06 "Readability and Demo Frame" (no new canon)

A small user-experience milestone before more story or world content:

- in-game start/title frame and control legend (discoverable without a facilitator);
- pause/restart presentation, end-of-prototype card or boundary marker;
- visible mute/volume feedback using the existing M state, plus any approved accessibility options;
- full-route timing sheet and uncoached playtest for the 7,000 px route;
- no new story beat, enemy, region or control.

This would make future first-time tests self-serve. It does not advance the search narrative and would need its own scope note.

### Option C · M06 "One More Story-Neutral Clearing" (gameplay extension)

Extend the route with one additional puzzle/encounter region using existing mechanics and the proven `?` test-start pattern. This is useful for length and systemic testing but postpones the narrative turn and needs an approved theme/mechanic before work starts.

## Recommendation

1. Run the [M05 playtest sheet](PLAYTEST_M05.md) first; its findings may change onboarding priorities.
2. If the creative lead is ready to decide D1–D7, approve this capture proposal (with edits) before any code is written.
3. If those story answers are not ready, choose Option B so the next increment remains useful and story-neutral. Do not begin capture implementation by default.
