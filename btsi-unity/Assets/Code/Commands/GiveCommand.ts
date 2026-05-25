import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import PlayerManager from "../PlayerManager/PlayerManager";
import { AuthLevel } from "../AuthLevel";
import Msg from "../PlayerGui/Msg";
import { Airship } from "@Easy/Core/Shared/Airship";
import PlayerData from "Code/PlayerManager/PlayerData";
import CommandManager from "./CommandManager";

export const ValidGiveFields: string[] = ["resources", "gems", "xp"];

export class GiveCommand extends ChatCommand {
	constructor() {
		// command name, alias, usage hints, and description
		super("give", ["give"], "<username: string> <field: resources | gems | xp> <quantity: number>", "adds an amount to a users data");
	}

	// Player that sent the command and the variables passed through as string arguments
	public Execute(player: Player, args: string[]): void {
		if ($CLIENT) return;
		CommandManager.Get().logger.Send(`${player.username} ran give command with args ${args.join(", ")}`);
		if (!CommandManager.Get().IsAuthorized(player, AuthLevel.Admin)) return;

		let target: Player | undefined = undefined;
		if (args.size() > 0) {
			target = Airship.Players.FindByUsername(args[0]);
		}
		if (!target) return Msg.Send(player, "Invalid target!");

		let field: string | undefined = undefined;
		if (args.size() > 1) {
			field = args[1];
		}
		if (!field || !ValidGiveFields.includes(args[1])) return Msg.Send(player, "Invalid field!");

		let quantity: number | undefined = undefined;
		if (args.size() > 2) {
			quantity = tonumber(args[2]);
		}
		if (!quantity) return Msg.Send(player, "Invalid quantity!");
		
		if (field === "xp" && quantity < 0) return Msg.Send(player, "Cannot take xp!");

		PlayerManager.Get().UpdatePlayerDataValue(target.userId, field as keyof PlayerData, (value) => value as number + quantity);
		Msg.Send(player, `Gave ${target.username} ${quantity} ${field}`);
	}
}