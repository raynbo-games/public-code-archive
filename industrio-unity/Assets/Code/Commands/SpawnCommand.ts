import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import { Blocks } from "Code/Data/Build/Blocks";
import PluginManager from "Code/PluginManager/PluginManager";
import PlayersPlugin from "Code/Plugins/Players/PlayersPlugin";
import PlayerZonePlugin from "Code/Plugins/Sector/PlayerZone/PlayerZonePlugin";
import { SectorArea } from "Code/Plugins/Sector/SectorType";

export class SpawnCommand extends ChatCommand {
	constructor() {
		super("spawn", ["spawn"], "/spawn");
	}

	public Execute(player: Player, args: string[]): void {
		if ($CLIENT) return;
		if (player.orgRoleName !== "Owner") throw error("Only game owner can set default saves!");
		const user = PluginManager.Get().GetOrCreatePlugin(PlayersPlugin).GetUser(player);
		if (!user) throw error("No user");
		const zone = PluginManager.Get().GetOrCreatePlugin(PlayersPlugin).GetUserActiveZone(player);
		if (!zone || zone[0] !== SectorArea.PlayerZones) throw error("No zone");
		let b = 0;
		for (let x = 0; x < 50; x += 1) {
			for (let y = 0; y < 50; y += 1) {
				for (let z = 0; z < 50; z += 1) {
					b++;
					(zone[1] as PlayerZonePlugin).SetVoxel(Blocks.GetID(Blocks.Stone), new Vector3(x - 50, y - 50, z - 50), 0);
					if (b % 30 === 0) WaitFrame();
				}
			}
		}
	}
}