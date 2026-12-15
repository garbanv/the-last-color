# Creature design

## Approved scope

An evil parasite kidnaps the dog. Monsters, parasites and infected creatures appear during the search. Their individual forms, classifications and encounter rules remain open.

## Existing experiments

Both sprites use generated dark shapes with pale marks. Contact with either triggers the same scene restart.

| Class | Behavior in source | Limitation |
| --- | --- | --- |
| Bacteria | Gravity disabled. Patrols between x 300 and 520 at 45 px/s. Chases at 95 px/s below 180 px horizontal distance and disengages beyond 280 px. | Ignores height. Crouching ends pursuit but contact remains lethal. |
| Parasite | Coils for 460 ms, lunges for up to 420 ms, then recovers for 1,200 ms. | The body remains dangerous during recovery. The attack direction locks during warning. |

Neither class establishes a canonical species or identifies the kidnapper.

## Proposed review

Preserve these experiments separately from the companion test. Before selecting encounters, verify that players can distinguish patrol from pursuit and anticipate a lunge from pose and motion. Review the intended role of each threat with the creative lead before producing final assets.

## Milestone 04 · Provisional encounter studies

Neither design identifies the kidnapper. The test sequence establishes no story chronology.

- [Ground parasite](parasite-warning.png) — proximity within 190 px horizontally and under 75 px vertically triggers a warning. Raised tendrils, pale spots and a falling sound cue precede a short lunge. A moving jump clears its body. The Shepherd waits and then follows over it.
- [Infected bat](infected-bat.png) — suspended by dark filaments, the bat descends when the boy approaches. The cluster of glowing spots marks the dangerous central body. The wings frame the obstacle and are outside the collision area. Crouch until fully clear. The Shepherd lowers his head automatically.

Playtest whether players can distinguish decorative pods from active threats without sound. Check whether the dangerous area beneath the bat is legible, particularly when approaching from the right.
