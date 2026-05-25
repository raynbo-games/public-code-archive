import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import PlayerManager from "../PlayerManager/PlayerManager";
import { AuthLevel } from "../AuthLevel";
import Msg from "../PlayerGui/Msg";
import { Airship } from "@Easy/Core/Shared/Airship";
import CommandManager from "./CommandManager";

export class AuthCommand extends ChatCommand {
	constructor() {
		// command name, alias, usage hints, and description
		super("auth", ["auth"], "<username: string> <level: number>", "sets a users auth level");
	}

	// Player that sent the command and the variables passed through as string arguments
	public Execute(player: Player, args: string[]): void {
		if ($CLIENT) return;
		CommandManager.Get().logger.Send(`${player.username} ran auth command with args ${args.join(", ")}`);
		if (!CommandManager.Get().IsAuthorized(player, AuthLevel.Admin)) return;
		const authLevel = CommandManager.Get().GetPlayerAuth(player);

		let target: Player | undefined = undefined;
		if (args.size() > 0) {
			target = Airship.Players.FindByUsername(args[0]);
		}
		if (!target) return Msg.Send(player, "Invalid target!");

		let level: number | undefined = undefined;
		if (args.size() > 1) {
			level = tonumber(args[1]);
		}
		if ((!level && level !== 0) || level < 0 || level > AuthLevel.Owner || (level % 1 !== 0 && level !== 0)) return Msg.Send(player, "Invalid level!");
		const targetAuthLevel = PlayerManager.Get().GetPlayerDataValue(target.userId, "authLevel");
		if (targetAuthLevel >= authLevel) return Msg.Send(player, "You can only change auth levels of people with a lower rank than you!");
		if (level >= authLevel) return Msg.Send(player, "You can only give people a level lower than yours!");
		PlayerManager.Get().SetPlayerDataValue(target.userId, "authLevel", level);
		Msg.Send(player, `Set ${target.username} auth level to ${level}`);
	}
}