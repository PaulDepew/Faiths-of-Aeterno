# Faiths of Aeterno

A character quiz for players in the world of Aeterno. Fifteen questions suggest the faith a character would keep, then who answers inside it: one of the ten Paragons, an arch-wyrd, a Dragon Sage, an Imperial House of the Empire of Dawn, or a way of keeping the faith.

It is a companion to [Aether Affinity](https://pauldepew.github.io/Aether-Affinity/) and [Suggested Culture](https://pauldepew.github.io/Suggested-Culture-Aeterno/). Players can enter an affinity and a culture. Both give a small push and add their own lore to the result.

## Files
- `index.html`: page layout and styling
- `lore.js`: faiths (`L`), patrons, houses and ways (`P`), cultures (`CUL`) and Aether affinities (`AFF`)
- `questions.js`: story questions (`Q`), narrowing rounds (`F`) and patron questions (`PQ`)
- `emblems.js`: every emblem, drawn in code
- `quiz.js`: scoring, the result page and the shareable image
- `images/`: the twelve house crests, and the preview picture for shared links
- `images/patrons/`: the paintings of the arch-wyrds, the Dragon Sages, the Hirdtree and the Empress, each with a round `-face` version. `ART` in `lore.js` lists them with their descriptions, and the faith and culture parts use them. The affinity quiz and its entries stay free of them, so that they suit any character. A patron without a painting keeps its emblem.
- `.nojekyll`: tells GitHub Pages to serve the files as they are

## The journey through all three quizzes
[Aether Affinity](https://pauldepew.github.io/Aether-Affinity/), [Suggested Culture](https://pauldepew.github.io/Suggested-Culture-Aeterno/) and [Faiths of Aeterno](https://pauldepew.github.io/Faiths-of-Aeterno/) build one character together, in any order.
- The bar at the top shows what the player has so far. The character is saved in their browser and shared by all three sites.
- Each result nudges the next quiz: 3 points for a strong tie, 1.5 for a lighter one, in every direction.
- When all three are known, from the quizzes or chosen from a list, **Character** opens one combined report: how the three fit together, everything for the character sheet, lore, questions and notes. It can be copied as an image, as text or as a link.
- **Travel the Map** sends the finished character to the living 3D map at [lostamongpines.com](https://lostamongpines.com/), which dresses them to match and lets them walk its roads. The character travels in the link, because the map is at another address. Notes are never in it.
- `journey.js` does all of this and is the same file in every site. It is generated, so do not edit it. After changing lore, gifts or emblems in any site, run `node tools/build-journey.mjs` in the Faiths-of-Aeterno repository, with the three repositories side by side in folders named `aether-affinity`, `suggested-culture-aeterno` and `faiths-of-aeterno`. Then upload all three.

### The encyclopedia

Every affinity, people, faith and patron has its own entry. Each part stays locked until its quiz has given a suggestion, so the suggestion always comes first. Runner-up suggestions, match rows and patrons link straight to their entries.

Any entry can be chosen for the character, whatever the quiz suggested. A link such as `#read=people.salt` or `#read=faith.wave.wave1` opens one entry, if its part is unlocked. "Start a new character" locks everything again.

## Hosting on GitHub Pages
Open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.

## How scoring works
1. **Nine story questions** (three groups of three, from a pool of 18). The best-fitting faith gets 3 points, others that fit get 1.5.
2. **Three narrowing rounds** between the leading faiths, worth 3, 3 and 4. The last choice decides the faith.
3. **Two patron questions** for that faith. The player's own pick decides.
4. **One question** about how the character holds the faith.

An affinity or a culture gives 3 points to its strongest faiths and 1.5 to its lighter ones, about as much as one story answer each. They lean the patron choice too: an affinity always offers its matching Dragon Sage or Imperial House.

The Church of the Reverent Mother has two entries, duty (`hearth`) and passion (`heart`), so it comes up about twice as often as any other faith.

## Faith gifts
`BLESS` in `lore.js` holds what each faith grants. Every faith gets the same three things, so they stay balanced:
- **Keepsake**: an item that also works as a Holy Symbol.
- **Welcome**: how fellow believers help, with no numbers attached.
- **Blessing**: one small effect, once per Long Rest. None repeats a culture gift or an Aether Affinity perk.

The Grimmhaus Automations module holds a copy of these. If you change them here, change them there too.

## Editing safely
- Every story question must use all 15 faith keys exactly once across its answers.
- In each group of three questions, every faith must be a best fit exactly once. That keeps the quiz fair.
- Every narrowing question needs one line for each faith.
- Every patron question must place each patron of that faith in exactly one answer.
- Leave GM-only secrets out of `lore.js`. Anyone can read it.
