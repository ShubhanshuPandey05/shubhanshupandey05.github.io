# Village characters: where they come from

All six files are made from **VRoid Studio sample models by the VRoid Project (pixiv Inc.)**, which VRoid released under **CC0** (no rights reserved). Each file's own VRM licence metadata, written by the VRoid Project, also says: anyone may use it, commercial use allowed, modification allowed, redistribution allowed, no credit needed.

| File | Used as | Original model | Licence statement |
| --- | --- | --- | --- |
| `player.vrm` | The player (Shubhanshu) | 桜田 史利矢 (Sakurada Fumiriya) | VRoid help: "The CC license for this model is CC0. This model can be edited and used freely." <https://vroid.pixiv.help/hc/en-us/articles/360014788554-Sakurada-Fumiriya> |
| `haru.vrm` | Haru, fishing off the dock | 桜田 史利矢 (Sakurada Fumiriya), original colours | same as above |
| `shino.vrm` | Shino, at the shrine | 千駄ヶ谷 篠 (Sendagaya Shino) | CC0, per the VRM metadata (`redistribution=allow`, `modification=allow`, `credit=unnecessary`) |
| `vita.vrm` | Mei, in the rice paddies | ヴィータ (Vita, AvatarSample_F) | CC0, per the VRM metadata |
| `vivi.vrm` | Aiko, on the road | ビビ (Vivi, AvatarSample_E) | CC0, per the VRM metadata |
| `victoria.vrm` | Rin, on the skills farm | ヴィクトリア・ルービン (Victoria Rubin, AvatarSample_G) | CC0, per the VRM metadata |

VRoid's FAQ on the sample models' conditions of use: <https://vroid.pixiv.help/hc/en-us/articles/4402614652569-Do-VRoid-Studio-s-sample-models-come-with-conditions-of-use>

## What was changed

`frontend/scripts/bake-village-models.py` made these files from the originals. It:

- removed each file's thumbnail picture, the unused vertex colours and the face shapes the game doesn't use (it keeps blinking, smiling and one mouth shape);
- re-encoded the textures at 512 px (the face at 1024 px) to make the files smaller;
- for `player.vrm` only: dark hair, a warmer skin tone, a short beard and moustache painted on the face texture, and a charcoal jumper instead of navy. The sunglasses are added in code at runtime.

The copies the script started from had already had their textures re-encoded (geometry, bones and shapes untouched) by the open-source project `progh2/yutnori`, which documents the same VRoid sources and licence.

Nothing else in the Village design is downloaded: the animals, props, buildings, music and footsteps are all made in code.
