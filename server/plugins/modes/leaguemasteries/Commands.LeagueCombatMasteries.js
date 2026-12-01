/**
 * Developer commands: `::mastery` shows the character's tiers, points and challenges;
 * `::mastery <melee|ranged|magic> <tier 1-6>` unlocks through the usual checks;
 * `::mastery point <1-10>` awards a challenge's point through the real path (the only way to the
 * echo boss challenges, whose bosses this cache lacks).
 */
const Common = require("./Common.LeagueCombatMasteries");
const Points = require("./Points.LeagueCombatMasteries");
const Unlock = require("./Unlock.LeagueCombatMasteries");
const Interface = require("./Interface.LeagueCombatMasteries");

function status(player) {
  const tiers = Common.masteries(player);
  const done = Object.keys(Common.pointsEarned(player));
  player.sendMessage(Common.message("masteryStatus", {
    melee: tiers.melee, ranged: tiers.ranged, magic: tiers.magic, passive: Common.passiveTier(player),
    available: Common.available(player), earned: Common.earned(player),
    challenges: done.length ? done.join(", ") : Common.message("challengeNone"),
  }));
}

function masteryCommand({ player, parts }) {
  if (!Common.isEchoes(player)) {
    player.sendMessage(Common.message("notLeague"));
    return true;
  }
  const what = String(parts[1] ?? "").trim().toLowerCase();
  if (!what) {
    status(player);
    return true;
  }
  if (what === "add" || what === "max") {
    const wanted = what === "max" ? Common.MAX_POINTS : Number(parts[2] ?? 1);
    if (!Number.isInteger(wanted) || wanted < 1) {
      player.sendMessage(Common.message("masteryUsage"));
      return true;
    }
    const granted = Points.addBonus(player, wanted);
    player.sendMessage(granted > 0 ? `Added ${granted} bonus combat mastery point(s).` : `You already have the most points you can spend (${Common.MAX_POINTS}).`);
    status(player);
    return true;
  }
  if (what === "point") {
    const entry = Points.challenges()[Number(parts[2]) - 1];
    if (!entry || !Number.isInteger(Number(parts[2]))) {
      player.sendMessage(Common.message("masteryUsage"));
      return true;
    }
    const awarded = Points.award(player, entry.key);
    player.sendMessage(Common.message(awarded ? "pointAwarded" : "pointRepeat", { key: entry.key }));
    return true;
  }
  const tier = Number(parts[2]);
  if (!Common.style(what) || !Number.isInteger(tier) || tier < 1 || tier > 6) {
    player.sendMessage(Common.message("masteryUsage"));
    return true;
  }
  Unlock.unlock(player, what, tier);
  return true;
}

/** `::masteries`: opens the combat mastery screen for any player who has the masteries (any rank). */
function masteriesCommand({ player }) {
  if (!Common.isEchoes(player)) {
    player.sendMessage(Common.message("notLeague"));
    return true;
  }
  Interface.show(player, false);
  return true;
}

module.exports = function attach(api) {
  api.registerCommand("masteries", masteriesCommand, api.core.PlayerRights.NONE, "Open your combat masteries");
  api.registerCommand("mastery", masteryCommand, api.core.PlayerRights.DEVELOPER,
    "Your combat masteries; unlock one: ::mastery <melee|ranged|magic> <tier 1-6>; earn a point: ::mastery point <1-10>; bonus points: ::mastery add <n> | ::mastery max (up to 18)");
};
