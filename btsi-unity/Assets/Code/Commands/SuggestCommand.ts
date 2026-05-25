import { Platform } from "@Easy/Core/Shared/Airship";
import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import Msg from "../PlayerGui/Msg";
import { AuthLevel } from "../AuthLevel";
import CommandManager from "./CommandManager";

export class SuggestCommand extends ChatCommand {
	constructor() {
		super("suggest", ["suggest"], "/suggest <text>", "submits a suggestion");
	}

	public Execute(player: Player, args: string[]): void {
		if ($CLIENT) return;
		CommandManager.Get().logger.Send(`${player.username} ran suggest command with args ${args.join(", ")}`);
		if (!CommandManager.Get().IsAuthorized(player, AuthLevel.Tester)) return;
		// Get the parameter if it was sent
		let msg = args.join(" ");
		if (!msg) return Msg.Send(player, "Invalid message!");
		Platform.Server.DataStore.GetAndSetKey(`_suggestions`, (data) => {
			if (!data) data = [];
			let d = data as string[];
			d.push(`User ID: ${player.userId}   Username: ${player.username}   Time: ${DateTime.now().FormatUniversalTime("%d.%m.%Y@%H:%M.%S")}   Suggestion: ${msg}`);
			return d.sort();;
		});
		Msg.Send(player, `Suggestion Submitted: ${msg}`);
	}
}