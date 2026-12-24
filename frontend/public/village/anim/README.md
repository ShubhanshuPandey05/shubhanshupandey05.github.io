# Village movement: where the animation comes from

`motions.glb` holds the clips that move every character in the Village: the player (man or woman) and all the villagers. They come from two free animation packs by Quaternius, both released under **CC0 1.0** (public domain, no credit required). They are credited here anyway, with thanks.

| Pack | File used | Where it came from | Licence |
| --- | --- | --- | --- |
| Universal Animation Library, Standard | `Godot/AnimationLibrary_Godot_Standard.glb` from `universal_animation_librarystandard.zip` | <https://opengameart.org/content/universal-animation-library>, posted by Quaternius; pack page <https://quaternius.com/packs/universalanimationlibrary.html> | CC0 1.0 |
| Universal Animation Library 2, Standard | `Unreal-Godot/UAL2_Standard.glb` from `universal_animation_library_2standard.zip` | <https://opengameart.org/content/universal-animation-library-2>, posted by Quaternius; pack page <https://quaternius.com/packs/universalanimationlibrary2.html> | CC0 1.0 |

The licence was checked in three places for each pack. The `License.txt` inside each zip reads "CC0 1.0 Universal (CC0 1.0) Public Domain Dedication, https://creativecommons.org/publicdomain/zero/1.0/ ... Models by @Quaternius". Both OpenGameArt pages list "License(s): CC0". Both quaternius.com pack pages say "Free to use in personal, educational and commercial projects. (CC0 License)". Only the free Standard packs were used, not the paid Source versions.

SHA-256 of the files used, for anyone re-baking:

- `universal_animation_librarystandard.zip`: `18ff1a7215f4852b320203e8aaf02a1578b5c8eef9027fbaedfcedc7b85a3ac2`
- `AnimationLibrary_Godot_Standard.glb`: `1b7bf67866360665426bb99e4c71bd619f19b408453c24e30f0c3071601eee5c`
- `universal_animation_library_2standard.zip`: `ec0e40d6d78fe9aaad59e322f40865a8675c22f0745e291622e54520391a9217`
- `UAL2_Standard.glb`: `0815dd05531cae9bc313fc9c0ba81330bc72f8e19ec45f73738e74ddc5796a43`

## Clips used

| In the game | Clip in the pack | Used for |
| --- | --- | --- |
| `idle` | Idle_Loop | standing about |
| `walk`, `jog`, `sprint` | Walk_Loop, Jog_Fwd_Loop, Sprint_Loop | blended by speed, in step |
| `jumpStart`, `jumpLoop`, `jumpLand` | Jump_Start, Jump_Loop, Jump_Land | jumping and falling |
| `swim`, `swimIdle` | Swim_Fwd_Loop, Swim_Idle_Loop | swimming, treading water |
| `drive` | Driving_Loop | at the wheel of the truck or the boat |
| `talk` | Idle_Talking_Loop | villagers talking to you |
| `yes` | Yes (pack 2) | a villager's thumbs up when you first meet |
| `foldArms` | Idle_FoldArms_Loop (pack 2) | the player, after standing still a while |
| `plant` | Farm_PlantSeed (pack 2) | Mei planting rice |
| `phone`, `harvest`, `water`, `kneel`, `carryWalk` | Idle_TalkingPhone_Loop, Farm_Harvest, Farm_Watering, Fixing_Kneeling, Walk_Carry_Loop | villagers' jobs: Hana on the phone, Yui cutting wheat, Taro watering, Genji mending the fence, Daichi carrying crates |

## How the file is made

`frontend/scripts/bake-village-motions.mjs` reads the two pack files and writes `motions.glb`:

```
node scripts/bake-village-motions.mjs AnimationLibrary_Godot_Standard.glb UAL2_Standard.glb
node scripts/bake-village-motions.mjs AnimationLibrary_Godot_Standard.glb UAL2_Standard.glb --set activities
```

The first writes `motions.glb`, the second `activities.glb` (about 260 KB for 11 clips). The game loads `activities.glb` in the background while the valley loads; if it can't, the player still fishes, chops and cooks, just without those moves.

It moves each clip off the packs' mannequin skeleton onto a standard humanoid (both are lined up in a T-pose first, so the clips fit bodies of any shape), samples it 30 times a second, and keeps only the turn of each humanoid bone and the movement of the hips, at 16 bits a number (about 550 KB for all 19 clips). For walking, jogging and sprinting it also measures how fast the clip covers the ground and when each foot is down, so the game can play them at the speed the character really moves and keep planted feet still. The game fits the clips to each VRM character as it loads (`src/village/game/motion.js`). No mesh, texture or other part of the packs is shipped.

## The player's activities: `activities.glb`

`activities.glb` holds the clips for the things the player can do in the valley (fishing, chopping wood, sitting, eating, dancing, cooking), from the same two packs:

| In the game | Clip in the pack | Used for |
| --- | --- | --- |
| `cast` | OverhandThrow (pack 2) | casting a fishing line |
| `holdRod` | Idle_Torch_Loop (pack 1), mirrored onto the right arm | holding the rod out while waiting for a bite |
| `reel` | Sword_Idle (pack 1) | braced, reeling a fish in |
| `chop` | TreeChopping_Loop (pack 2) | chopping wood (with an axe in the hand) |
| `sitDown`, `sit`, `standUp` | Sitting_Enter, Sitting_Idle_Loop, Sitting_Exit (pack 1) | sitting on benches and logs |
| `eat` | Consume (pack 2), mirrored | eating a dish you cooked |
| `dance` | Dance_Loop (pack 1) | dancing (G) |
| `interact` | Interact (pack 1) | cooking at the stove or a campfire |
| `no` | Idle_No_Loop (pack 2), head only | a shake of the head when a fish gets away |

The player's garden and building borrow from `motions.glb` too: `plant` to sow, `harvest` to pull up crops and weeds and pick mushrooms, `water` with a watering can, `kneel` with a hammer to build or break stone, and `yes` on landing a fish.
