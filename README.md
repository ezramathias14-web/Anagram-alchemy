# Anagram Alchemy

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

One cauldron of letters. Ninety seconds. Brew every word you can.

Anagram Alchemy is a small, complete word game: each round hands you one long
word — BREWMASTER, WORDSMITH, STARLIGHT or MOONLIGHT — and you brew as many
words as you can from its letters before the clock runs out. A word scores
length × length × 10, a word that uses the round's golden letter scores
double, and brews in a row without a miss build a combo worth +25 each. A
miss breaks the combo, and a hint costs 25 points.

## Run it

Serve `game/` with any static server and open `index.html`, for example:

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080. No install, no network, keyboard and mouse.

## Rules

- Build a word of 3 or more letters using only the cauldron's letters, then
  press Enter (or the Brew button) to brew it.
- A word must be in the book of words and must not have been brewed already
  this round. The game tells you exactly why a brew fails.
- Press H for a hint: it names the first letter and length of a word you
  have not found yet, for 25 points.
- When the 90 seconds run out, the round ends and your score, words brewed,
  best combo and best brew are shown. Play again for a new cauldron.

## Controls

Type letters · Enter brew · Backspace take a letter back · Esc clear ·
H hint · mouse: tap tiles to add letters, tap your word to remove one.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ezra-mathias&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
