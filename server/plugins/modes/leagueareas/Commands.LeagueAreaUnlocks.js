/**
 * Developer command: `::areas` lists your areas, the next unlock and where you stand;
 * `::areas <id|name>[, <id|name>...]` unlocks those areas past the slots, tasks and first pick (LOCAL CHANGE: stock
 * used the usual checks); `::areas all` (and `::leagueunlock`) every area the league offers. (`::area` is
 * AdminCommands' Area-class debug.)
 */
const Common = require("./Common.LeagueAreaUnlocks");
const Regions = require("./Regions.LeagueAreaUnlocks");
const Unlock = require("./Unlock.LeagueAreaUnlocks");

function areaCommand({ player, parts }) {
  const type = Common.leagueOf(player);
  if (type === null) {
    player.sendMessage(Common.message("notLeague"));
    return true;
  }
  const argument = parts.slice(1).join(" ").trim();
  if (!argument) {
    const at = player.getLocation();
    const here = Regions.areaAt(type, at.getX(), at.getY());
    const next = Common.nextSlot(type, player);
    player.sendMessage(Common.message(next ? "areaList" : "areaListFull", {
      league: Common.leagueInfo(type).shortName,
      areas: Common.unlocked(player).map((id) => Common.area(id).name).join(", "),
      next: next?.tasks,
      tasks: Common.tasks(player),
      here: here === null ? Common.message("openArea") : Common.area(here).name,
    }));
    return true;
  }
  if (argument.toLowerCase() === "all") {
    const added = Unlock.unlockAll(player);
    player.sendMessage(added.length ? `Unlocked: ${added.join(", ")}.` : "Every area is unlocked already.");
    return true;
  }
  const ids = [];
  for (const entry of argument.split(",").map((text) => text.trim()).filter(Boolean)) {
    const area = /^\d+$/.test(entry) ? Common.area(Number(entry)) : Common.areaByName(entry);
    if (!area) {
      player.sendMessage(Common.message("noArea", { name: entry }));
      continue;
    }
    ids.push(area.id);
  }
  const added = Unlock.forceUnlock(player, ids);
  if (added.length) player.sendMessage(`Unlocked: ${added.join(", ")}.`);
  else if (ids.length) player.sendMessage(Common.message("alreadyUnlocked"));
  return true;
}

function unlockAllAreas(request) {
  const added = Unlock.unlockAll(request.player);
  if (added.length) request.done.push(`areas ${added.join(", ")}`);
}

module.exports = function attach(api) {
  api.onCustomEvent("league:dev-unlock-all", unlockAllAreas);
  api.registerCommand("areas", areaCommand, api.core.PlayerRights.DEVELOPER, "List your league areas, or unlock them past the limits: ::areas [id or name, ...|all]");
};
