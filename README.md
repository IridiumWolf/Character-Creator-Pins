# Character Creator Pins

An AI Dungeon script by [IridiumWolf](https://play.aidungeon.com/profile/IridiumWolf) that keeps Character Creator picks in the story.

Character Creator picks are story cards, usually with a placeholder trigger that never comes up in normal writing, so the AI soon stops seeing them. This script finds the cards the player picked and pins them.

## What it does

- Pins every story card whose `Type: Title` appears on its own line in Plot Essentials. AI Dungeon writes the player's picks there in that form.
- Works for other cards too: add a `Type: Title` line to Plot Essentials yourself. Spacing and capitals don't matter.
- If two cards share a type and title, the Character Creator one is pinned.
- Stops after its first few turns, so a card you unpin later stays unpinned.
- Never changes card triggers or the text sent to the AI, and works on cache-efficient models.

## Install

1. Open the [AI Dungeon website](https://aidungeon.com/) on a computer and edit your scenario.
2. In the **Details** tab, scroll down to **Scripting**, turn on **Scripts Enabled** and select **Edit Scripts**.
3. Replace everything in these two tabs, and leave **Input** and **Output** as they are:

| Tab | File |
|---|---|
| Library | [src/library.js](src/library.js) |
| Context | [src/context.js](src/context.js) |

4. Save.

**Already using other scripts?** Add the library to the end of your Library tab, and add `text = PinCCPicks(text);` inside the `modifier` function of your Context tab.

Keep the `// @cache-compatible` line in the Context tab. Without it, the script won't run on cache-efficient models.

## License

[MIT](LICENSE)
