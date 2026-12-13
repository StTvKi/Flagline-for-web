# Flagline for web

Open **index.html** in a modern browser to play. The file contains the entire game, including all 299 flags and their credits. No installation, account, desktop app, remote assets or build tools are needed to play. The catalog and challenge format match Flagline 0.6.1.

## On a phone

For a public link, upload just `index.html` to a static web host and open the resulting HTTPS address. Serve it as HTML and allow the included scripts, styles and data images. The game works from a subdirectory too. No other project files need to be public.

For a private test on a Mac with Python 3, double-click **Play on phone.command**. On any computer with Python 3 you can run `python3 serve.py --lan` in this directory. Open the displayed address in the phone's browser while connected to the same trusted Wi-Fi. If necessary, replace the host with the computer's Wi-Fi IPv4 address. Some guest networks block connections between devices.

The optional server listens on all interfaces with `--lan` and serves only the game. Anyone who can reach its port can load the game while it runs. Stop it with Control-C. For a local-only preview run `python3 serve.py` without `--lan`. Add `--port 8081` if the default port is busy.

## Playing

- Choose **Casual → Classic → Easy → Start quiz**. Tap or click an answer, press 1–6, or use the arrow keys and Enter. Press P to pause or Escape to leave.
- **Reverse** shows six flags. **Survival** gives one to three lives. **Time Attack** gives 60 or 120 seconds. Use **Adaptive** to focus on flags you find difficult.
- Generate a code under **Challenge codes**. On every device, including the creator's, select **Use code** to load the same draw. Use FL1 and FL2 with edition `25461E31`.
- Results support sorting, reviewing guesses and practising selected flags. **Flag library** supports aliases and spelling without accents. Tap a row to see the image, credits, checksum and source.

Records, saved setups, preferences and practice history use browser local storage. A different device, browser, site or port has its own data. Local file storage behaviour varies across browsers. Clearing site data deletes the profile. No profile is imported from the desktop app.

Flash durations use browser animation frames. Physical presentation cannot be verified, so Flash results are unranked. Competitive rounds become unranked after any pause or loss of focus. Adaptive and review rounds are always unranked.

## Development

Edit the files under `src/`, then rebuild. The checked-in `index.html` is generated. Python 3.10+ and Node 22+ suffice for the following checks. No third-party packages are required.

```sh
python3 -B build.py
node tests/game.cjs
node tests/browser.cjs
```

The browser smoke test uses Chrome on macOS with an isolated temporary profile. Set `CHROME` to another Chromium executable if needed. Set `SHOTS` to an existing directory to save screenshots.

- `src/game.js` handles settings, scoring helpers, FL1 and FL2, seeded draws, crop selection and distractors. `src/round.js` owns time, progress, learning and local persistence.
- `src/app.js` renders setup. `screens.js`, `play.js`, `results.js`, `events.js` and `style.css` implement the other screens, controls and responsive layout.
- `catalog.json` and `assets/` are local copies of the frozen inventory. `src/previews.json` stores 128-pixel PNG previews and 36 × 36 colour grids exported for this edition. The grid bytes encode runs of 1–16 pixels in the high nibble (length minus one) and the palette bit length in the low nibble (zero for transparency). The build checks inventory, preview data, image dimensions and SHA-256 digests.
- `tests/draws.txt` contains nine reference draws from Flagline 0.6.1. The tests compare 457 questions, all six ordered choices, crops and point ceilings. They also exercise frame budgets at 60, 120, 144 and 240 Hz, pause, retries, record comparisons, practice and early endings.

See [Flag guide](FLAGS.md), [Image inventory](CATALOG.md) and [MIT licence](LICENSE). Individual flag designs retain their own attribution and licence terms. The game includes credits under **How to play** and in each flag's detail view.
