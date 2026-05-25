import { Airship } from "@Easy/Core/Shared/Airship";
import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import PlayerManager from "../PlayerManager/PlayerManager";
import { AuthLevel } from "../AuthLevel";
import Msg from "../PlayerGui/Msg";
import CommandManager from "./CommandManager";

export class IDCommand extends ChatCommand {
	constructor() {
		// command name, alias, usage hints, and description
		super("id", ["id"], "<username: string>", "Gets a users id from there username");
	}

	// Player that sent the command and the variables passed through as string arguments
	public Execute(player: Player, args: string[]): void {
		if ($CLIENT) return;
		CommandManager.Get().logger.Send(`${player.username} ran id command with args ${args.join(", ")}`);
		if (!CommandManager.Get().IsAuthorized(player, AuthLevel.Tester)) return;

		// Get the parameter if it was sent
		let username = ""
		if(args.size() > 0){
			username = args[0];
		}
		
		// Create a log message
        const p = Airship.Players.FindByUsername(username);
		const logMessage = `User ${username} has id of "${p ? p.userId : "N/A"}"`;
		Msg.Send(player, logMessage);

		// Log to console on server
		print(logMessage);
	}
}