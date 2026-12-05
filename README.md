# Twin Type

[![Make.fun word game bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Make.fun rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mert-mayda-marketingart/twin-type/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard)
[![Make.fun reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mert-mayda-marketingart/twin-type/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

One shared vowel changes every word on the board. Read the clues and pick a vowel. A correct choice earns points and advances automatically.

The edition has ten puzzles. It starts with two linked words and builds up to four. The blank can fall in a different spot in each word. Choose a vowel with the mouse or with **A**, **E**, **I**, **O**, or **U**.

Open a puzzle hint or a numbered word’s second clue in **Hints**. Use **Tab** to reach the hint buttons and **Enter** or **Space** to open them. Hints are free, and the streak clock keeps running.

A correct choice earns 100 points times the current streak, with a minimum multiplier of ×1. It adds one to your streak and resets the countdown to eight seconds. Each full countdown removes one from the streak. A wrong choice leaves the clock running at the same pace. Every puzzle stays open until you solve it. Your personal best stays on your device when browser storage is available.

The score card previews your next award and keeps the last solve’s base points, multiplier, and award visible as the streak falls.

## Run locally

Open [game/index.html](game/index.html) in desktop Chrome, or serve the `game/` directory with any static HTTP server. All assets are included. No installation or internet connection is needed.

## Build the Make.fun dossier

With Node 22.18 or newer, run the entrypoint with a fresh output directory.

```sh
dossier_dir=$(mktemp -d)
MAKEFUN_OUTPUT_DIR="$dossier_dir" node main.ts
printf '%s\n' "$dossier_dir"
```

The entrypoint copies `game/` and `screenshots/` and writes `dossier.json` to that directory. Make.fun uses `/output` by default.
