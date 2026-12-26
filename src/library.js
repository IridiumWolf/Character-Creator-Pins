/* PinCCPicks — pins Character Creator selections into context.
   Script by IridiumWolf.

   Setup picks are Story Cards with a dummy trigger, so once the engine writes
   them into Plot Essentials they never fire again. This ticks them as pinned,
   which forces their entry into context regardless of triggers.

   It pins any card whose "Type: Title" appears on its own line in Plot
   Essentials. That covers the engine's own setup picks and any pair the player
   adds there by hand. When two cards share a Type and Title, the one flagged
   for character creation wins.

   It stops for good once it has done its work, so a card the player unpins
   afterwards stays unpinned.

   Context tab:  text = PinCCPicks(text)
*/

const PinCCPicks = (function () {

  // Safety cap on how many turns this may act over. One run normally does the
  // job; the rest is slack for picks that reach Plot Essentials a turn late.
  const RUN_LIMIT = 3;

  // The engine writes the picks into Plot Essentials, which the bare `memory`
  // global holds verbatim. state.memory is only an override layer and reads ""
  // unless a script has written to it, so it is a fallback, not the source.
  function searchArea(text) {
    if (typeof memory !== "undefined" && memory && typeof memory.context === "string" && memory.context) {
      return memory.context;
    }
    if (state.memory && typeof state.memory.context === "string" && state.memory.context) {
      return state.memory.context;
    }
    const len = typeof info === "object" && info && info.memoryLength;
    return typeof len === "number" && len > 0 ? text.slice(0, len) : text;
  }

  // Collapses runs of whitespace and tidies the spacing around colons, so a
  // hand-typed "Race :  Human" matches a card the same way the engine's own
  // "Race: Human" does. Applied to both sides, so they cannot disagree.
  function labelKey(value) {
    return String(value).replace(/\s+/g, " ").replace(/ +:/g, ":").trim().toLowerCase();
  }

  // Every card indexed by "type: title", so a Plot Essentials line can be looked
  // up directly. Duplicates resolve in favour of the character-creation card:
  // a scenario may ship a flagged option alongside an ordinary card of the same
  // name, and the flagged one is the pick the player actually made.
  function indexByLabel() {
    const index = {};

    for (const card of storyCards) {
      if (!card || typeof card.type !== "string" || typeof card.title !== "string") continue;

      const label = labelKey(card.type + ": " + card.title);
      if (label === ":") continue;

      const held = index[label];
      const better = !held ||
        (card.useForCharacterCreation === true && held.useForCharacterCreation !== true);
      if (better) index[label] = card;
    }

    return index;
  }

  // Always returns the text it was given, unchanged.
  return function PinCCPicks(text) {
    const S = state.pinCCPicks = state.pinCCPicks || { runs: 0, done: false, pinned: {} };
    if (S.done || typeof text !== "string" || !text) return text;

    // Empty until the cards load. Doesn't burn a run.
    if (!storyCards || !storyCards.length) return text;

    S.runs++;

    // Each pick appears in Plot Essentials on its own line as "Axis: Option".
    // Whole lines, not substrings: placeholder answers are interpolated into
    // Plot Essentials, so player-typed text sits in the search area and could
    // otherwise pin a card that was never chosen.
    const lines = new Set(
      searchArea(text).split("\n").map(labelKey).filter(Boolean)
    );

    const index = indexByLabel();
    let anyPinned = false;

    for (const line of lines) {
      const card = index[line];
      if (!card || S.pinned[card.id]) continue;   // never touch the same card twice

      card.isPinned = true;
      S.pinned[card.id] = true;
      anyPinned = true;
    }

    // One more pass after the first, in case a pick reaches Plot Essentials a
    // turn late. Then stop, so the player owns these cards from here on.
    if ((S.runs >= 2 && !anyPinned) || S.runs >= RUN_LIMIT) S.done = true;

    return text;
  };
})();