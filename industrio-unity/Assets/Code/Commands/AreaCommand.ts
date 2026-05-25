import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import PluginManager from "Code/PluginManager/PluginManager";
import PlayersPlugin from "Code/Plugins/Players/PlayersPlugin";
import { Sector, SectorArea } from "Code/Plugins/Sector/SectorType";

export class AreaCommand extends ChatCommand {
	constructor() {
		super("area", ["area"], "/area <area>", "joins a area");
	}

	public Execute(player: Player, args: string[]): void {
        if ($CLIENT) return;
		if (args.size() < 1) return;
		if (args[0] !== SectorArea.PlayerZones && args[0] !== SectorArea.Hub) return;
		PluginManager.Get().GetOrCreatePlugin(PlayersPlugin).GetUser(player).SwitchServerType(Sector.Industria, args[0]);
	}
}