# Flagline flag guide

Use **Flag library** to search the catalog by name or category. Click a flag to inspect it. After a close-up or tiny crop round, the review shows the selected rectangle and the points calculation. Each entry includes a source link, variant, status, width-to-height ratio, file verification date and SHA-256 checksum.

## Coverage

The catalog uses the [UN member and observer convention](https://flagpedia.net/about) for sovereign states. Each place belongs to one quiz category. These categories describe gameplay and make no claim about political recognition.

All 299 flags ship with the app and work offline. The [catalog](CATALOG.md) lists the files checked against the project inventory, grouped in the game as 195 sovereign states, 29 territories, 45 islands, 17 regions and 13 disputed or historical entries. The sources include the [variable-height Flagpedia pack](https://flagpedia.net/download/images), local drawings and 34 frozen Wikimedia Commons PNG renders. [Flagpedia documents its local variants](https://flagpedia.net/about). Colours in drawings can be approximations. Each build verifies file checksums, dimensions and the frozen previews and colour grids. Each challenge identifies its catalog edition and algorithm version.

## Quiz settings

Choose Easy, Medium, Hard or Extreme to set the categories, flag view, attempts, exposure and count. Editing those settings switches the label to Custom. A preset that conflicts with the game format restores Classic. Select any combination of categories, or select all five at once. The flag can stay visible or disappear after a preset or custom duration (0.10–30 seconds). Under **Custom**, enter the number of seconds in steps of 0.01. The minus and plus buttons step by 0.10 seconds. The answers remain available. Pause or press P to hide the entire question and freeze both clocks. Resuming and retrying preserve the remaining display time.

## Flash duration

Under **Show flag for**, choose **Flash…** to see the requested duration, the nearest whole number of refresh intervals, the resulting target and record eligibility. At a fixed 60 Hz the shortest setting is 16.67 ms. Faster displays can also offer 8.33 or 4.17 ms. Use **83.33 ms** for a shared challenge across these four fixed rates.

| Target | 60 Hz | 120 Hz | 144 Hz | 240 Hz |
|---|---:|---:|---:|---:|
| 100 ms | 6 | 12 | ≈14 | 24 |
| 83.33 ms | 5 | 10 | 12 | 20 |
| 50 ms | 3 | 6 | ≈7 | 12 |
| 33.33 ms | 2 | 4 | ≈5 | 8 |
| 16.67 ms | 1 | 2 | ≈2 | 4 |
| 8.33 ms | — | 1 | ≈1 | 2 |
| 4.17 ms | — | — | — | 1 |

Counts marked ≈ are rounded. The web edition treats every Flash round as unranked. A dash means the request is shorter than one frame. Loading such a challenge on a slower display uses one frame and disables records. The code retains the original target.

Flagline estimates refresh intervals from browser animation callbacks and counts them from the first draw. It uses 60 Hz until an estimate is available. The browser cannot verify actual screen presentation or measure physical panel response. Short exposures share the 40% bonus cap. The 100 ms custom setting uses the same Flash rules.

## Competition and learning

Casual and Competitive records are separate. Pausing or losing focus in Competitive makes the result unranked. Open Challenge codes, generate a code, and use it on every device, including the one that generated it. Editing the setup releases the challenge. The code includes the library edition, quiz algorithm, random seed and game settings. Display preferences stay local.

Reverse asks for a flag given the name. Survival gives one to three lives, one attempt per flag. Time Attack counts correct answers in 60 or 120 seconds or until the deck runs out. Survival and Time Attack count the full planned deck in the possible points. A timed-out flag remains visible for review.

Adaptive practice uses weighted sampling without replacement. Errors, repeat guesses, persistent confusions, slow responses and time since the last review increase priority. A run of quick first-attempt successes reduces it. Neither adaptive nor review rounds qualify for records.

The result columns sort in either direction. Select checkboxes to practise a custom list. Click a row for full guess names, the source, the original crop and the points calculation. Records, favourites, preferences and learning history stay in local storage for this browser and site. Clearing site data removes them.

## Scoring

Performance is the sum of points earned divided by the sum available, shown as a percentage. Records compare the exact ratios before rounding for display, then the shorter total time. The results screen shows the difference from the previous best in percentage points and seconds.

The maximum for one question is the rounded product of its base value, viewing multiplier, attempt allowance and display bonus.

- States earn 100 base points, territories 125, islands 135, regions 140 and disputed or historic flags 150. These weights are game design choices. A given flag keeps its base value across sets.
- Full flags pay 1×, close-ups 1.6× and tiny crops 2.2×. Crop size varies within a tier, so a random rectangle cannot change the possible points.
- Choosing one, two or three attempts gives 100%, 90% or 80% of that value. A correct first, second or third guess retains 100%, 55% or 30%. A miss earns zero. A repeated disabled answer has no effect.
- The display bonus is 12% for 2 seconds, 22% for 1 second and 40% for 0.25 seconds. Custom times use the integer part of 60 divided by (1 + seconds), minus 8, limited to 0–40%. Unlimited display earns no bonus.
- Speed credit is 100% for one second, then 75% plus 25% divided by (1 + seconds beyond the first / 4). This gives 87.5% at five seconds and 80% at seventeen seconds. Time includes retries and excludes countdown, loading and pauses.
- Multiply the question maximum by guess and speed credit, round once, then add the points across the round. Results also show correct flags and time. Practice is unranked. Earlier correct-count records are kept separate from points records.

Ten full state flags with unlimited display have a ceiling of 1,000 points. Select **Extreme** for the highest possible score. Mixed random samples show a range before the draw and the actual maximum in results.

## Selected variants and references

- Martinique uses the red triangle with green above black chosen in 2023. See the [French Society of Vexillology account](https://drapeaux-sfv.org/actus/communications/Au-sujet-du-drapeau-de-la-Martinique), [design reference](https://commons.wikimedia.org/wiki/File:Flag_of_Martinique.svg) and [screen colour discussion](https://crwflags.com/FotW/FLAGS/mq.html). No exact legal RGB specification is assumed.
- The [Syrian design](https://commons.wikimedia.org/wiki/File:Flag_of_Syria_(2025-).svg) shows green, white and black bands with three red stars. Afghanistan is included only with the republic tricolour associated with the [UN mission](https://estatements.un.org/estatements/10.0010/20250707100000000/tKvBYuAGp/XzLKcjVA_nyc_en.pdf). It represents a specific convention for a contested flag.
- French Guiana uses the [green and yellow local flag with a red star](https://www.crwflags.com/fotw/Flags/gf.html). Western Sahara uses the [Sahrawi design](https://flagpedia.net/western-sahara). New Caledonia uses the [local Kanak flag](https://flagpedia.net/new-caledonia). Local use can differ from legal status.
- Curaçao follows the [government construction rules](https://gobiernu.cw/wp-content/uploads/2024/10/99.-GT-Lv-Curacaose-vlag.pdf). Puerto Rico follows the [common construction with a star diameter of two fifths of the height](https://commons.wikimedia.org/wiki/File:Flag_of_Puerto_Rico_(sheet_of_construction).svg).
- Nordic references include [Norway](https://www.norden.org/en/information/norwegian-flag), [Sweden](https://www.norden.org/en/information/swedish-flag), [Denmark](https://www.norden.org/en/information/danish-flag), [Greenland](https://www.norden.org/en/information/greenland-flag), [Åland](https://www.norden.org/en/information/aland-flag) and the [Faroe Islands](https://www.norden.org/en/information/faroese-flag). The UK Flag Registry lists the proportions for [Orkney](https://www.flaginstitute.org/wp/flags/orkney-flag/) and [Shetland](https://www.flaginstitute.org/wp/flags/shetland-flag/).
- Peru, Bolivia and Costa Rica use civil designs. Questions avoid pairing near-identical flags such as Chad and Romania. Close-ups favour identifiable colour boundaries and reduce the likelihood of alternatives with the same visible pattern.

## Regional sources

[The Nordic Council](https://www.norden.org/en/information/sami-flag) and the [Sámi Council measurements](https://www.crwflags.com/FOTW/flags/xn_sami.html) inform the Sámi design. Other references include the [District of Columbia](https://os.dc.gov/page/dc-symbols), [La Palma government order](https://www.gobiernodecanarias.org/boc/1991/001/003.html), [Kurdistan Regional Government](https://austria.gov.krd/en/flagge-und-hymne/), [Juan Fernández municipality flag history](https://www.crwflags.com/fotw/flags/cl-jfe.html) and [Barotseland historical designs](https://www.crwflags.com/fotw/flags/zm_ba.html).

Each row links to the source and its history. The image inventory identifies Commons PNG renders and local drawings. The Saba image is a local drawing of the stripes, diamond and star. Its credit identifies the Commons reference. The [Juan Fernández file](https://commons.wikimedia.org/wiki/File:Bandera_Juan_Fern%C3%A1ndez.png) carries public domain notices and lists CC BY-SA 4.0 in its structured data. The credit and licence link are retained here.

The MIT licence covers original game code. Each Creative Commons image retains the specific licence linked in its row. Flagline resizes images, makes previews and displays cropped regions during play. Local redrawings use approximate screen colours. Flagline contributions to adaptations of CC BY-SA images are offered under the same licence and version as the corresponding artwork. Keep the source link, attribution, change information and licence with each image when redistributing it.

| Place and reference | Design | Artwork or reference credit | Availability |
|---|---|---|---|
| [Abkhazia](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_Abkhazia.svg) | De facto flag | Achim1999 | Built in |
| [Alaska](https://commons.wikimedia.org/wiki/File:Flag_of_Alaska.svg) | State flag | Benny Benson | Built in |
| [Antarctica](https://flagpedia.net/about) | Graham Bartram design • unofficial | Flagpedia | Built in |
| [Artsakh (Nagorno-Karabakh)](https://commons.wikimedia.org/wiki/File:Flag_of_Artsakh.svg) | Historical flag • former republic | Dylmur and contributors | Built in |
| [Ascension Island](https://commons.wikimedia.org/wiki/File:Flag_of_Ascension_Island_PD.svg) | Island flag | Shervinafshar | Built in |
| [Azores](https://commons.wikimedia.org/wiki/File:Flag_of_the_Azores.svg) | Autonomous region | Tonyjeff | Built in |
| [Bali](https://commons.wikimedia.org/wiki/File:Flag_of_Bali.svg) | Provincial flag | AnonyLog | Built in |
| [Barotseland](https://commons.wikimedia.org/wiki/File:Flag_of_Barotseland.svg) | Historical diagonal design | Himasaram | Built in |
| [Bonaire](https://flagpedia.net/about) | Island flag | Flagpedia | Built in |
| [Bougainville](https://commons.wikimedia.org/wiki/File:Flag_of_Bougainville.svg) | Autonomous region | Aliasd | Built in |
| [British Antarctic Territory](https://commons.wikimedia.org/wiki/File:Flag_of_the_British_Antarctic_Territory.svg) | Territorial flag | Masur • [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) | Built in |
| [British Indian Ocean Territory](https://flagpedia.net/about) | Crown and palm design | Flagpedia | Built in |
| [Canary Islands](https://commons.wikimedia.org/wiki/File:Flag_of_the_Canary_Islands.svg) | Civil tricolour | Zirland | Built in |
| [Ceuta](https://commons.wikimedia.org/wiki/File:Flag_of_Ceuta.svg) | Autonomous city | Ulaidh • [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Built in |
| [Chechnya](https://commons.wikimedia.org/wiki/File:Flag_of_the_Chechen_Republic.svg) | Republic flag | Lokal Profil | Built in |
| [Corsica](https://commons.wikimedia.org/wiki/File:Drapeau_de_la_Corse.svg) | Moor’s head design | Louis de Lauban • [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Built in |
| [Crimea](https://commons.wikimedia.org/wiki/File:Flag_of_Crimea_%28Latest_version%29.svg) | Regional tricolour | Патрік Павловський • [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Built in |
| [District of Columbia](https://commons.wikimedia.org/wiki/File:Flag_of_Washington%2C_D.C.svg) | Washington, D.C. | -xfi- | Built in |
| [Easter Island](https://commons.wikimedia.org/wiki/File:Flag_of_Rapa_Nui%2C_Chile.svg) | Rapa Nui • Reimiro | Mario E. Fuente Cid | Built in |
| [Flemish Region](https://commons.wikimedia.org/wiki/File:Flag_of_Flanders.svg) | Flanders • red claws and tongue | Tom Lemmens | Built in |
| [French Southern and Antarctic Lands](https://flagpedia.net/about) | TAAF flag | Flagpedia | Built in |
| [Galápagos](https://commons.wikimedia.org/wiki/File:Flag_of_the_Gal%C3%A1pagos_Islands.svg) | Provincial flag | Zscout370 | Built in |
| [Guadeloupe](https://flagpedia.net/about) | Local black-field design • unofficial | Flagpedia | Built in |
| [Hawaii](https://commons.wikimedia.org/wiki/File:Flag_of_Hawaii.svg) | State flag | Dbenbenn | Built in |
| [Juan Fernández Islands](https://commons.wikimedia.org/wiki/File:Bandera_Juan_Fern%C3%A1ndez.png) | Municipal flag of the archipelago | Xarucoponce • [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Built in |
| [Johnston Atoll](https://commons.wikimedia.org/wiki/File:Flag_of_the_Johnston_Atoll.svg) | Unofficial atoll flag | USA Gov. | Built in |
| [Kaliningrad](https://commons.wikimedia.org/wiki/File:Flag_of_Kaliningrad_Oblast.svg) | Oblast flag | RaviC | Built in |
| [Kurdistan](https://commons.wikimedia.org/wiki/File:Flag_of_Kurdistan.svg) | Kurdistan Region • 21 rays | Wikimedia Commons | Built in |
| [La Palma](https://commons.wikimedia.org/wiki/File:Flag_of_La_Palma.svg) | Island flag | Porao | Built in |
| [Lord Howe Island](https://commons.wikimedia.org/wiki/File:Flag_Lord_Howe_island_unoffical.svg) | Vaughan design • unofficial | ChaseKiwi • [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Built in |
| [Madeira](https://commons.wikimedia.org/wiki/File:Flag_of_Madeira.svg) | Autonomous region | Brian Boru and Nuno Tavares • [CC BY-SA 1.0](https://creativecommons.org/licenses/by-sa/1.0/) | Built in |
| [Mallorca](https://commons.wikimedia.org/wiki/File:Flag_of_Mallorca.svg) | Island flag | Himasaram | Built in |
| [Mayotte](https://flagpedia.net/about) | Local arms • unofficial | Flagpedia | Built in |
| [Melilla](https://commons.wikimedia.org/wiki/File:Flag_of_Melilla.svg) | Autonomous city | SanchoPanzaXXI (coat of arms), Xinese-v, HansenBCN and contributors • [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | Built in |
| [Menorca](https://commons.wikimedia.org/wiki/File:Bandera_de_Menorca.svg) | Island flag | Joan M. Borràs (ebrenc), HansenBCN and contributors • [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) | Built in |
| [Northern Cyprus](https://commons.wikimedia.org/wiki/File:Flag_of_the_Turkish_Republic_of_Northern_Cyprus.svg) | De facto flag | Mike Rohsopht and contributors • [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Built in |
| [Northern Ireland](https://flagpedia.net/about) | Ulster Banner • historical and sporting | Flagpedia | Built in |
| [Prince Edward Island](https://commons.wikimedia.org/wiki/File:Flag_of_Prince_Edward_Island.svg) | Provincial flag | E Pluribus Anthony | Built in |
| [Quebec](https://commons.wikimedia.org/wiki/File:Flag_of_Quebec.svg) | Fleurdelisé | René Chaloult and Krun | Built in |
| [Saba](https://commons.wikimedia.org/wiki/File:Flag_of_Saba.svg) | Island flag | Reference by Mysid at the English Wikipedia, SiBr4 and contributors • [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | Built in |
| [Saint Barthélemy](https://flagpedia.net/about) | Local arms • unofficial | Flagpedia | Built in |
| [Saint Helena](https://flagpedia.net/about) | Island flag | Flagpedia | Built in |
| [Sardinia](https://commons.wikimedia.org/wiki/File:Flag_of_Sardinia.svg) | Regional flag | icnussa (original), Xander89 (vectorisation) and contributors • [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | Built in |
| [Sicily](https://commons.wikimedia.org/wiki/File:Flag_of_Sicily.svg) | Regional flag | Angelo Romano | Built in |
| [Sint Eustatius](https://commons.wikimedia.org/wiki/File:Flag_of_Sint_Eustatius.svg) | Island flag | Andrwsc and SiBr4 • [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Built in |
| [Somaliland](https://commons.wikimedia.org/wiki/File:Flag_of_Somaliland.svg) | De facto flag | Government of Somaliland | Built in |
| [South Ossetia](https://commons.wikimedia.org/wiki/File:Flag_of_South_Ossetia.svg) | White, red and yellow tricolour | Wikimedia Commons | Built in |
| [Sápmi](https://commons.wikimedia.org/wiki/File:Sami_flag.svg) | Sámi flag | Jeltz | Built in |
| [Tasmania](https://commons.wikimedia.org/wiki/File:Flag_of_Tasmania.svg) | State flag | State of Tasmania | Built in |
| [Tibet](https://commons.wikimedia.org/wiki/File:Flag_of_Tibet.svg) | Snow Lion flag | Wikimedia Commons | Built in |
| [Transnistria](https://commons.wikimedia.org/wiki/File:Flag_of_Transnistria_%28state%29.svg) | State variant with canton emblem | Wikimedia Commons | Built in |
| [Tristan da Cunha](https://commons.wikimedia.org/wiki/File:Flag_of_Tristan_da_Cunha.svg) | Island flag | XRMap contributors | Built in |
| [Wake Island](https://commons.wikimedia.org/wiki/File:Flag_of_Wake_Island.svg) | Unofficial island flag | Denelson83 | Built in |
| [Wallonia](https://commons.wikimedia.org/wiki/File:Flag_of_Wallonia.svg) | Regional flag | Tom Lemmens | Built in |
| [West Papua](https://commons.wikimedia.org/wiki/File:Morning_Star_flag.svg) | Morning Star flag | Pumbaa80 | Built in |
