# Anatomy Lab verification captures

All captures are from `http://localhost:5173/?mode=space` in SPACE mode, at the desktop viewport, after entering **Anatomy Lab**.

| File | State shown |
| --- | --- |
| `01-assembled.png` | Assembled tooth in NORMAL view, dissection at 0%. |
| `02-exploded.png` | Full authored exploded view, dissection at 100%. |
| `03-internal-pulp-xray.png` | X-RAY view with the pulp chamber selected at rest. |
| `04-internal-canals-xray.png` | X-RAY view with the root canals selected at rest. |
| `05-three-roots-isolated.png` | Full exploded view with cementum isolated, showing the three separate roots. |
| `06-enamel-selected.png` | Enamel independently selected and highlighted. |
| `07-dentin-selected.png` | Dentin independently selected and highlighted. |
| `08-reassembled.png` | State after REASSEMBLE returns the dissection timeline to 0% and the stage to Assembled. |
| `09-anatomy-lab-clinical.png` | Current default Anatomy Lab: clean clinical scene with no platforms, leaves, pillars, root-tip marker rings or gum-line ring. |
| `10-tooth-of-light-clinical.png` | The Tooth of Light journey chapter in the same clean clinical environment. |

Canvas pixel sampling during capture confirmed that the tooth occupies the centre of the viewport and that no green sanctuary environment pixels are present in the lab. The browser console reported no errors or warnings across the interaction sequence.

Chapter-scope verification: the Arrival chapter still renders the botanical platform, leaves and pillars. The Tooth of Light chapter and Anatomy Lab render neither the sanctuary group nor any matching leaf (`#3d6b5f`), pillar (`#2a2c25`) or teal platform (`#2f9c95`) pixels. The clinical views use the dark `#0f1518` background and leave empty space around the tooth for rotation, zoom and dissection.

The round teal root-tip markers and the thin gum-line ring were removed after captures `01`–`08` were made; `09` shows the current 12-structure model.

