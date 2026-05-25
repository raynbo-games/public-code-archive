import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import PlayerManager from "../PlayerManager/PlayerManager";
import { AuthLevel } from "../AuthLevel";
import Msg from "../PlayerGui/Msg";
import { BlockList } from "Code/Data/BlockList";
import PlotManager from "Code/Plot/PlotManager";
import { DisasterList } from "Code/Data/DisasterList";
import RoundManager from "Code/GameManager/RoundManager";
import CommandManager from "./CommandManager";

export const ValidSpawnFields: string[] = ["roof", "disaster", "cube", "death"];

export class SpawnCommand extends ChatCommand {
	constructor() {
		// command name, alias, usage hints, and description
		super("spawn", ["spawn"], "<field: roof | disaster | cube | death> <key: key>", "spawns a shape on your plot with a given block name");
	}

	// Player that sent the command and the variables passed through as string arguments
	public Execute(player: Player, args: string[]): void {
		if ($CLIENT) return;
		CommandManager.Get().logger.Send(`${player.username} ran spawn command with args ${args.join(", ")}`);
		if (!CommandManager.Get().IsAuthorized(player, AuthLevel.Admin)) return;

		let field: string | undefined = undefined;
		if (args.size() > 0) {
			field = args[0];
		}
		if (!field || !ValidSpawnFields.includes(args[0])) return Msg.Send(player, "Invalid field!");

		let key: string | undefined = undefined;
		if (args.size() > 1) {
			key = args[1];
		}
		if (!key) return Msg.Send(player, "Invalid key!");

		if (field === "roof") {
			const block = BlockList.find((b) => b.name.split(" ").join("") === key);
			if (!block) return Msg.Send(player, "No block found!");
			const plot = PlotManager.Get().GetPlayerPlot(player);
			if (!plot) return Msg.Send(player, "No plot found for you!")
			for (let x = -7; x <= 7; x++) {
				for (let z = -7; z <= 7; z++) {
					plot.PlaceBlockServer(block.name, new Vector3(x, 19, z));
				}
			}
			Msg.Send(player, `Spawned a ${key} ${field} on your plot`);
		}

		if (field === "cube") {
			const block = BlockList.find((b) => b.name.split(" ").join("") === key);
			if (!block) return Msg.Send(player, "No block found!");
			const plot = PlotManager.Get().GetPlayerPlot(player);
			if (!plot) return Msg.Send(player, "No plot found for you!")
			for (let x = -7; x <= 7; x++) {
				for (let y = 1; y <= 20; y++) {
					for (let z = -7; z <= 7; z++) {
						if (x !== -7 && x !== 7 && y !== 1 && y !== 20 && z !== -7 && z !== 7) continue;
						plot.PlaceBlockServer(block.name, new Vector3(x, y, z));
					}
				}
				Msg.Send(player, `Spawned a ${key} ${field} on your plot`);
			}
		}

		if (field === "disaster") {
			const disaster = DisasterList.find((disaster) => disaster.name.split(" ").join("") === key);
			if (!disaster) return Msg.Send(player, "No disaster found!");
			RoundManager.Get().StartDisaster(disaster);
			Msg.SendAll(`Spawned ${disaster.name}`);
		}

		if (field === "death") {
			const disasterCount = tonumber(key);
			if (!disasterCount || disasterCount < 0 || disasterCount % 1 !== 0) return Msg.Send(player, "Invalid quantity!");
			RoundManager.Get().StartDisasters(disasterCount);
			Msg.SendAll(`Spawned ${disasterCount} disasters`);
		}
	}
}
