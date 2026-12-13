# Flagline flag guide

Open **Flag library** to search by name and filter by one or more categories. Select **All flags** to clear the category filter. Each flag has an artwork credit, licence, source link, file checksum and dimensions in the [inventory](catalog.json). The [catalog](CATALOG.md) lists the sources and licences in readable form.

## Coverage

All 347 flags and their previews are stored locally. The six categories contain 195 sovereign states, 29 territories, 44 islands, 16 regions, 13 disputed or historical flags and 50 U.S. states. Each flag belongs to one category. Alaska and Hawaii appear only under U.S. states. Washington, D.C. remains in Regions. Georgia has distinct labels for the country and the U.S. state.

The sovereign state category follows the [UN member and observer convention](https://flagpedia.net/about). Categories make no claim about political recognition. Each build verifies the artwork checksums, dimensions, previews and colour grids.

## Quiz settings

| Difficulty | Categories | View | Display | Flags |
|---|---|---|---|---|
| Easy | Sovereign states | Full flag | Always | 10 |
| Medium | Sovereign states, territories and islands | Full flag | 2 s | 25 |
| Hard | All | Full flag | 0.5 s | 50 |
| Extreme | All | Tiny crop | 0.25 s | All |

Choose any combination of categories or select all six. Change the view, count or duration to customise a round. Each question allows one answer. **Reverse** keeps all six full flags visible, so difficulty changes the categories and count only. **Survival** starts with one to three lives and takes one per error. **Time Attack** uses the preset categories, view and duration without a flag count. The flags reshuffle as needed until 60 or 120 seconds of play have elapsed. An unanswered flag at the buzzer is skipped.

## Display time

**Show flag for** includes Always, fixed durations down to 4.17 ms and Custom. Custom accepts 0.10 to 30 seconds in steps of 0.01. The buttons adjust by 0.10 seconds. The answers remain visible after the flag disappears.

At 100 ms or less, the browser estimates a whole number of frames using its refresh callbacks, with a minimum of one. For example, a 4.17 ms request targets about 16.67 ms at 60 Hz and 4.17 ms at 240 Hz. The setup shows the estimated duration. Physical display time can vary. The requested duration determines the bonus, challenge and leaderboard. Every duration qualifies for records.

## Competition

All normal rounds are competitive. Press Pause or P to hide the question and freeze both clocks. Pausing or switching tabs makes the round unranked. A practice round started from results is also unranked. Review a row to see your answer, the full flag, any selected crop and the points calculation.

Generate a challenge code and select **Use code** on every device, including the one that generated it. The code fixes the library edition, quiz settings and random seed. Editing settings releases the challenge. FL3 uses separate challenges and records because the available flags and scoring changed.

## Scoring

- Sovereign states earn 100 base points, territories 125, islands 135, regions and U.S. states 140, and disputed or historical flags 150.
- Full flags use the base value. Tiny crops multiply it by 2.2.
- Always adds no bonus. For a timed display, divide 60 by one plus the requested seconds, round down, subtract 8 and clamp the result to 0–50%. This gives 12% at 2 s, 32% at 0.5 s, 40% at 0.25 s and 50% at 4.17 ms.
- Multiply the base by the view multiplier and the display factor, then round to the nearest point. For example, a U.S. state in Extreme has a maximum of 431 points (140 × 2.2 × 1.4, rounded).
- A correct answer within one second earns full points. After that, speed credit is 75% plus 25% divided by one plus the extra seconds divided by four. That gives 87.5% at five seconds and 80% at seventeen seconds. Multiply the maximum by speed credit and round to the nearest point. A wrong answer earns zero. Time excludes countdowns, loading and pauses.
- Accuracy is the percentage of answered flags that were correct. Streak is the longest sequence of correct answers. **Time Attack** ranks by correct answers, then total points. Other modes compare the percentage of the planned maximum, including unreached flags in Survival, then the shorter total time. In a mixed draw the setup shows a range and results show the actual maximum.

## Selected variants and references

- Martinique uses the red triangle with green above black chosen in 2023. See the [French Society of Vexillology account](https://drapeaux-sfv.org/actus/communications/Au-sujet-du-drapeau-de-la-Martinique), [design reference](https://commons.wikimedia.org/wiki/File:Flag_of_Martinique.svg) and [screen colour discussion](https://crwflags.com/FotW/FLAGS/mq.html). No exact legal RGB specification is assumed.
- The [Syrian design](https://commons.wikimedia.org/wiki/File:Flag_of_Syria_(2025-).svg) shows green, white and black bands with three red stars. Afghanistan is included only with the republic tricolour associated with the [UN mission](https://estatements.un.org/estatements/10.0010/20250707100000000/tKvBYuAGp/XzLKcjVA_nyc_en.pdf). It represents a specific convention for a contested flag.
- French Guiana uses the [green and yellow local flag with a red star](https://www.crwflags.com/fotw/Flags/gf.html). Western Sahara uses the [Sahrawi design](https://flagpedia.net/western-sahara). New Caledonia uses the [local Kanak flag](https://flagpedia.net/new-caledonia). Local use can differ from legal status.
- Curaçao follows the [government construction rules](https://gobiernu.cw/wp-content/uploads/2024/10/99.-GT-Lv-Curacaose-vlag.pdf). Puerto Rico follows the [common construction with a star diameter of two fifths of the height](https://commons.wikimedia.org/wiki/File:Flag_of_Puerto_Rico_(sheet_of_construction).svg).
- Nordic references include [Norway](https://www.norden.org/en/information/norwegian-flag), [Sweden](https://www.norden.org/en/information/swedish-flag), [Denmark](https://www.norden.org/en/information/danish-flag), [Greenland](https://www.norden.org/en/information/greenland-flag), [Åland](https://www.norden.org/en/information/aland-flag) and the [Faroe Islands](https://www.norden.org/en/information/faroese-flag). The UK Flag Registry lists the proportions for [Orkney](https://www.flaginstitute.org/wp/flags/orkney-flag/) and [Shetland](https://www.flaginstitute.org/wp/flags/shetland-flag/).
- Peru, Bolivia and Costa Rica use civil designs. Questions avoid pairing near-identical flags such as Chad and Romania. Tiny crops favour identifiable colour boundaries and reduce the likelihood of alternatives with the same visible pattern.

## Regional sources

[Flagpedia](https://flagpedia.net/about) lists its flag artwork as public domain. The [country pack](https://flagpedia.net/download/images) and 48 [U.S. state flags](https://flagpedia.net/us-states) from [FlagCDN](https://flagcdn.com/) are included locally. Alaska and Hawaii retain their existing Wikimedia Commons artwork and credits below. The individual Flag library pages link to the source files. Original Flagline drawings are included under the project MIT licence. The catalog records the public domain notices or Creative Commons licences from the linked Commons pages.

For educational sharing, keep the bundled source and licence information with the game. Laws governing official symbols can apply independently of copyright.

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
