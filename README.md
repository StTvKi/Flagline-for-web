# Flagline for Web

Recognise 347 flags, from sovereign nations to all 50 U.S. states. Play with full flags or identify them from a tiny crop.

## Play offline

Download [index.html](index.html) using GitHub’s **Download raw file** button and open it in your browser. The game includes every flag and preview. No installation or network connection is needed.

Choose a difficulty and select **Start quiz**. Tap a choice or press **1–6**. You get one guess per flag. Every display time qualifies for records, including the shortest settings. Press **P** to pause. Pausing or leaving a round makes it unranked.

## Ways to play

- Name the flag in **Classic** or pick the right flag from six in **Reverse**.
- In **Time Attack**, get as many flags right as you can in 60 or 120 seconds. Only answered flags count. The set reshuffles if you finish it.
- In **Survival**, each wrong answer costs one life.
- Share a challenge code for the same questions, crops and choices. Both players need the same game edition. Use the results screen to practise missed, slow or selected flags.

## Local high scores

Enter a name and select **Save score** after a ranked quiz. Select **Setups** under **High scores** to compare matching settings. Time Attack ranks by correct answers, then points. Other modes rank by percentage of maximum points, then shortest time. Survival includes unreached flags in its maximum.

Your browser stores favourites, preferences, personal bests and named scores locally. Removing a named score leaves your automatic best intact. Practice rounds are unranked.

This edition uses FL3 challenges and separate records. Previous scores stay in their original browser storage. Compatible preferences and favourites carry over. Old cropped views use Tiny crop.

## Build and test

Run `python3 build.py` with Python 3.10 or later to rebuild the standalone file. No extra packages are required. Run `node tests/game.cjs` and `node tests/browser.cjs` with a recent Node.js. The browser test uses an isolated Chrome profile. Set `CHROME` to the executable path outside the default macOS installation.

The original code is licensed under the [MIT License](LICENSE). See the [flag guide](FLAGS.md) for scoring, sharing terms and credits and the [inventory](CATALOG.md) for individual sources.
