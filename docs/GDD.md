# THE LAST COLOR · Game design

## Approved direction

A cinematic 2D puzzle platformer in a timeless landscape inspired by the Amazon rainforest and Venezuela. The player experiences the search for a stolen best friend through movement, encounters and environmental storytelling. The boy is vulnerable. His bond with his dog gives the journey its purpose.

The first production target is a polished **15–20 minute playable demo**. Its story boundaries, puzzle sequence and ending remain open. The forest prototype is an earlier test of movement and companionship.

## Current playable systems in source

| Action | Keyboard | Behavior |
| --- | --- | --- |
| Move | Left/right or A/D | Accelerate, turn and transition from walking to running |
| Jump | Up, W or Space | Press while grounded |
| Crouch | Down or S | Reduce height and speed, stay low until clear |
| Grip and pull | Down or S beside the marked stone, then walk away | Drag the stone along until it meets another solid element |

Press R to restart. In the default route the dog follows automatically. Jump onto the log or hold crouch to pass beneath it. The route ends at a world boundary and can be traversed in either direction.

Append ?hazards to the URL for the original test course with two contact hazards. The companion route now includes three puzzles and the infected forest. Its end remains a prototype boundary. Append ?puzzles, ?encounters or ?clearing to start at that section with earlier puzzles restored. These controls and encounters are provisional.

## Proposed prototype question

Can a player tell that the pair know and care about each other simply by walking, pausing and turning back? Observe a first playthrough without coaching. Ask what the player noticed about the dog and when they felt separated. Use those answers before designing companion puzzles.

## Design references

- [Narrative and canon](NARRATIVE_DESIGN.md)
- [Environment and visual language](ART_DIRECTION.md)
- [Boy and dog](CHARACTER_DESIGN.md)
- [Threats](CREATURE_DESIGN.md)
- [Implementation baseline](TECHNICAL_DESIGN.md)
- [Milestones and acceptance](ROADMAP.md)

## Milestone 02 · Companion route

Stand near the dog and crouch to invite a play bow. Keep moving to step up the first low trunk automatically. At the second, jump onto it or crouch underneath. Both characters make ripples in shallow water. Press M to toggle audio after keyboard interaction. R preserves mute when restarting.

## Milestone 03 · Environmental puzzles

The clearing beyond the stream tests two ideas using only movement, jumping and crouching. The carved stones, symbols and mechanisms are prototype designs with no assigned story meaning. Use ?puzzles to start at this clearing. R restores the chosen starting point and resets both puzzles.

### Playtest solutions

1. **The suspended platform.** Walk into the marked stone to push it along the track; it stops only when it meets another solid element. Hold S or Down while touching it and walk away to drag it back into position. Use it as a step and jump again to reach the high diamond plate. The stone sinks so the dog can follow.
2. **The paired plates.** Stop on the crouching figure’s plate and hold S or Down. The dog runs to the paw mark and bows. Hold until the second gate rises. Releasing early permits another attempt.

The gates stay open until restart. A brief glow rises when both friends enter the final clearing. Observe whether a first-time player understands the symbols and connects the second puzzle to the earlier play bow without coaching.

## Milestone 04 · Infected forest

Two avoidance encounters follow the paired plates. Use ?encounters to start with the gates open. The existing jump and crouch controls suffice. The dog follows without a separate damage or rescue mechanic. Contact restarts the pair near the relevant encounter with both gates open. R resets the route to the selected starting mode. Checkpoints last only for this play session.

## Milestone 05 · The Counterweight Clearing

One cooperative puzzle follows the infected forest. Use ?clearing to start beside it with the earlier gates open. The carved stones and symbols remain prototype mechanisms with no assigned story meaning. The exit gate stays open until restart.

### Playtest solution

Push the marked stone onto the diamond-carved weight plate. If it rolls past, hold S or Down beside it and walk back to drag it into place. Stop on the crouching figure’s plate and hold S or Down so the dog runs to the paw mark and bows. Hold until the exit gate rises and the stone sinks away. A brief glow rises when both friends pass through. Releasing early permits another attempt, and R restores the selected starting point and resets the whole route.
