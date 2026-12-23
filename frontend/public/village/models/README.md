# Village characters: where they come from

Six of the characters are VRoid Hub models. Each file's own VRM 1.0 licence metadata, set by its creator, allows use by anyone, corporate and individual commercial use, redistribution, modification, and redistribution of the modified file, with no credit required. For the five with a page listed below, the model's VRoid Hub page says the same. They are credited here anyway, with thanks.

| File | Used as | Model and creator | Page |
| --- | --- | --- | --- |
| `player-male.vrm` | The player, when "Man" is chosen | choclate boy, by Nathan Turner (VRM author field: Nitexnity) | <https://hub.vroid.com/en/characters/6724340438424288061/models/2922546526672081286> |
| `player-female.vrm` | The player, when "Woman" is chosen | Denise (casual), by TronSpectra | <https://hub.vroid.com/en/characters/9142851523094637432/models/663195643159239324> |
| `neo.vrm` | Mei, in the rice paddies; re-dressed as Sora, jogging the west road | NEO, by Hime11 | <https://hub.vroid.com/en/characters/2886291446993985460/models/2261937725561346216> |
| `gakuran.vrm` | Haru, fishing off the dock; re-dressed as Taro, watering the vegetables, and Kenji, the postman | human (gakuran_boy), by owo (VRM author field: mementomoriowo) | <https://hub.vroid.com/en/characters/7019841427885930836/models/931941913414656105> |
| `maid.vrm` | Aiko, on the way to market; re-dressed as Yui, cutting the wheat, and Hana, on the phone in the square | human (maid), by owo (VRM author field: moriowo) | <https://hub.vroid.com/en/characters/7019841427885930836/models/6687386923899295836> |
| `infosec.vrm` | Rin, on the skills farm; re-dressed as Genji, mending the pasture fence, and Daichi, carrying crates | Infosec2, by Tim | from VRoid Hub; licence from the file's VRM metadata |

One more, `shino.vrm` (Shino, at the shrine), is the VRoid Project's sample model 千駄ヶ谷 篠 (Sendagaya Shino) by pixiv Inc., released under CC0.

## What was changed

`frontend/scripts/bake-village-vroidhub.py` made the VRoid Hub files from the downloads. It:

- dropped each file's thumbnail picture and the face shapes the game doesn't use (it keeps blinking, smiling and one mouth shape);
- re-encoded the textures at 512 px (the face at 1024 px), so each file is about 3 MB instead of about 15;
- for `player-male.vrm` only: removed the cat ears.

`frontend/scripts/bake-village-models.py` made `shino.vrm` from the CC0 sample in the same way.

In the game, `src/village/game/dress.js` re-dresses copies of four of these files to make seven more villagers. It changes the colour of their hair, clothes, eyes and skin as they are drawn, and hides a few parts (a tie, a pair of glasses, a maid's headband). The files themselves are not changed, and every copy of one file shares its single download and its textures.

## How they move

The characters' movement (standing, walking, jogging, sprinting, jumping, swimming, driving, talking, planting, watering, harvesting, mending, carrying, phoning) comes from Quaternius's Universal Animation Library packs, released under CC0. See `../anim/README.md` for the exact files, licence checks and how `motions.glb` is made.

Nothing else in the Village design is downloaded: the animals, props, buildings, music and sounds are all made in code.
