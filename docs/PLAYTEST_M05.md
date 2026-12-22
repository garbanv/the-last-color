# Milestone 05 playtest · Observation sheet

Working test document · 2026-12-22 · not canon or acceptance.

Use this sheet to collect the two human checks still open for Milestone 05: uncoached first-time understanding of the Counterweight Clearing, and subjective listening of the audio mix. For a quick check, run one participant on `?clearing`. Run two or three if possible before deciding whether a clarity pass is needed.

## Setup

- Serve the current build with `npm run dev`.
- Baseline: the available Apple M1 target in Chrome 159 at 960 × 540 with hardware WebGL. If testing another browser, device or viewport, record it below and treat it as additional coverage.
- Use a fresh browser tab for each participant.
- Recommended route: `http://localhost:5173/?clearing`. It starts beside the clearing with the earlier puzzles restored. Record if you also time the full route at `/`.
- Use `?clearing` first so the participant does not have to solve earlier puzzles. If testing the full route, mark the route below and note time spent before the clearing.
- Audio on at a normal system volume; note headphones or speakers. Do not comment on the audio before the participant does.
- Do not demonstrate the stone, weight plate, bow plate, paw plate, dog behavior, grip-pulling or the latch. Keep the standard intro identical for every participant.
- Do not change code between participants. Write observations and quotes down without reframing them as design conclusions yet.
- Do not record personal names or other personal data. Use participant IDs such as P1, P2.

### Standard intro (read or paraphrase identically)

> This is an early prototype of a game about a boy and his dog. Play as far as you can. Click the game once so the keyboard works. Use the arrow keys or A/D to move, Space, W or Up to jump, S or Down to crouch, and R to restart. I can't explain what to do in the puzzles; thinking aloud is welcome. You can stop whenever you like.

Control keys are listed so the absence of an in-game control legend does not confound puzzle discovery. Nothing about how the controls interact with the puzzle is explained. If you want raw control discovery as a separate check, omit the key list and record that you did.

If asked what to do: "Explore and see what you can do; there is no time limit." If a participant asks for a hint, wait for at least 2–3 minutes of genuine aimless trying before giving the smallest neutral nudge, and record it below. Do not point at the solution.

## Participant record

| Field | Entry |
| --- | --- |
| Participant ID | |
| Date and time | |
| Facilitator | |
| Route and URL | `?clearing` / `/` / other: |
| Prior exposure to the game or solution | None / other: |
| Standard intro given? Keys listed? | Yes / No |
| Browser, OS, device, renderer (if known) | |
| Viewport / window size / zoom | |
| Audio output and volume | |
| Hints used (count, time, nudge) | |
| Session ended early? Why? | |

## Observation checklist

Use the notes columns for times, quotes, and exactly what the participant tried. Times are approximate from facilitator notes, not stopwatch precision.

### 1. Entry and movement

| Observe | Notes / time |
| --- | --- |
| Clicks game area, moves right without prompting | |
| Reads the stone ahead as part of the route or an object to try | |
| Uses jump/crouch only as needed; understands controls from intro | |
| Camera, movement or collisions feel confusing | |

### 2. Stone and carved weight plate

| Observe | Notes / time |
| --- | --- |
| Pushes the stone by walking into it (intentional or accidental) | |
| Recognises the carved weight plate as the target before or after moving the stone | |
| Stops the stone within the plate area (stone centre x 6,320, accepted within 36 px) | |
| If the stone rolls past, tries holding S/Down beside it and walking back to drag it | |
| If stuck, notes where and what they try; needs hint? | |

### 3. Calling the dog

| Observe | Notes / time |
| --- | --- |
| Steps onto the crouching-figure plate or tries crouching there | |
| Stays still while holding S/Down (latch requires 700 ms with stone on its plate) | |
| Notices the dog move to the paw plate and bow | |
| Understands that both the stone weight and the dog's weight are needed | |
| Releases early; retries without prompting? | |
| Tries calling the dog from elsewhere or without the stone | |

### 4. Gate, crossing and completion

| Observe | Notes / time |
| --- | --- |
| Notices the exit gate opening and the stone sinking | |
| Crosses the gate with the dog | |
| Notices the final moth/glow and rustle cue | |
| Any confusion at the far end of the prototype | |

### 5. Restart and stability

| Observe | Notes / time |
| --- | --- |
| Presses R when desired; returns to the clearing start (x 5,700) with stone reset and gate closed | |
| No hang, black screen, duplicate dog or repeated characters after R | |
| Presses R more than once; still healthy | |
| Any visible jitter, collision snag, camera problem or misplaced sprite | |

### 6. Audio listening

Tick what the participant appears to hear or comment on; prompt only after the session if needed. Objective levels have already been measured; this section is about subjective balance.

| Sound or check | Participant noticed? | Too quiet / balanced / harsh / other |
| --- | --- | --- |
| Ambient breeze, canopy and bird tones | | |
| Footsteps on ground/wood/wet surfaces | | |
| Stone sliding while pushed or pulled | | |
| Crouch/stand movement and dog's presence | | |
| Gate release when the latch completes | | |
| Final arrival rustle and glow | | |
| M mutes audio; pressing M again restores it | | |
| Anything hard to hear, startling or unpleasant | | |

## Post-play questions

Ask open questions first; do not supply the intended answer.

1. "Can you describe what you did in the last area?"
2. "What did you think the carved symbols and plates were for? What did you think the stone was for?"
3. "What did you notice about the dog? What made you think it did that?"
4. "Was there a moment you felt unsure what to do or stuck? What did you try?"
5. "Could you tell when something worked? What told you?"
6. "How did the sounds feel? Could you hear footsteps, the stone, the gate and the ending clearly? Was anything too loud, too quiet or harsh?"
7. "Anything else you want to mention?"

Record short quotes beside the answers where useful.

## Facilitator summary

| Item | Entry |
| --- | --- |
| Outcome | Solved unassisted / solved with hints / did not finish |
| Time to first stone movement | |
| Time until stone on weight plate | |
| Time until dog at paw plate / gate open | |
| Total time to arrival | |
| Did the participant connect both weights to the gate? Quote: | |
| Main hesitation or confusion (rank up to 3) | |
| Audio verdict from participant and facilitator | |
| Bugs, warnings or console errors observed | |
| Would this participant know what happened without the facilitator? Why? | |
| Recommended follow-up (do not implement during a session) | |

## Decision guide

Do not silently rewrite the sheet or tune the game between participants. After the planned sessions, the creative lead decides:

- **Accepted** — participants solved the clearing without coaching, connected the stone and dog weights to the gate, and reported no blocking confusion or audio problem. Record the uncoached playtest as passed; broader hardware coverage can remain open.
- **Accepted with notes** — the sequence works without hints but wording, cues or small polish items could improve. Record the notes separately before changing anything.
- **Clarity or audio pass needed** — one or more participants stalled at a specific step or could not hear a cue. Identify the specific step/cue and propose the smallest change for creative-lead approval. Do not widen the milestone unless approved.
- **Inconclusive** — too few participants, wrong setup or external interruption. Run another session; do not treat it as a pass.

If a participant playtests the full route, record elapsed time and where the session slowed, but keep the M05 decision focused on the clearing and audio. Record the result in `docs/ROADMAP.md` and `docs/TECHNICAL_DESIGN.md` only after the creative lead agrees to the conclusion.

## Quick results form

```
Participant:
Route / build / harness:
Outcome:
Time to solve:
Hints:
Connected stone + dog weights?:
Audio notes:
Confusion or bugs:
Quotes:
Creative-lead decision:
```
