# Flagline for Web

A browser version of the original Flagline quiz for macOS. How many of the 299 flags can you recognise from a tiny crop or a single frame?

## Play offline

Download [index.html](index.html) using GitHub’s **Download raw file** button, then open it in your browser. The file includes the entire game and all 299 flags.

Select **Start quiz** to play. Click or tap an answer, or press **1–6**. Press **P** to pause.

## Ways to play

- Name the flag in **Classic** or pick the right flag from six in **Reverse**.
- Race the clock in **Time Attack** or see how long you last in **Survival**.
- Practise flags you often miss with **Adaptive** or share a challenge code to play the same quiz as a friend.

## Local high scores

After a ranked quiz, enter a name and select **Save score**. Open **High scores** and select **Setups** to switch between combinations of game settings. Each list ranks players by the percentage of maximum points earned, with faster times breaking ties. In Survival and Time Attack, the totals include flags you never reached.

Your browser saves names, scores, progress and preferences locally on this device. Removing a score leaves the automatic personal best intact. Practice, Adaptive and paused Competitive rounds are unranked. Flash rounds are also unranked because browser timing can vary.

## Build from source

Run `python3 build.py` with Python 3.10 or later to rebuild `index.html`. No extra packages are required.

The code is licensed under the [MIT License](LICENSE). See the [flag guide](FLAGS.md) for artwork sources and credits.
