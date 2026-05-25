import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { Items } from "Code/Data/Build/Items";
import { Item } from "Code/Data/Classes/Item";
import PluginManager from "Code/PluginManager/PluginManager";
import PlayersPlugin from "Code/Plugins/Players/PlayersPlugin";
import { DataUtil } from "Code/Utility/DataUtil";

export class GiveCommand extends ChatCommand {
	constructor() {
		super("give", ["give"], "/give <item: item-name | all> <quantity:number>", "Give the player an item");
	}

	public Execute(player: Player, args: string[]): void {
        if (player.orgRoleName !== "Owner") throw error("Only owner can give items!")
		if ($CLIENT) return;
		if (args.size() < 1) return;

		const keys = DataUtil.GetAllKeys(Items);
		const lowercasedKeys = keys.map((k) => k.lower());

		const i = lowercasedKeys.indexOf(args[0].lower());
		if (i !== -1) {
			const id = Items.GetFromSystemName(keys[i])?.id;
			if (!id) return;
			const quantity = (args.size() > 1 ? tonumber(args[1]) : 1) ?? 1;
			PluginManager.Get().GetOrCreatePlugin(PlayersPlugin).GetUser(player).inventory.Give(id, quantity);
		}

		if (args[0].lower() === "all") {
			keys.forEach((k) => {
				const item = Items.GetFromSystemName(k);
				if (!item) return;
				const quantity = (args.size() > 1 ? tonumber(args[1]) : 1) ?? 1;
				PluginManager.Get().GetOrCreatePlugin(PlayersPlugin).GetUser(player).inventory.Give(item.id, quantity);
			});
		}
	}
}