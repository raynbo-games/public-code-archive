import { Airship } from "@Easy/Core/Shared/Airship";
import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import Msg from "../PlayerGui/Msg";
import PlayerManager from "../PlayerManager/PlayerManager";
import { AuthLevel } from "../AuthLevel";
import CommandManager from "./CommandManager";

export class NotifyCommand extends ChatCommand {
	constructor() {
		super("notify", ["notify"], "/msg <text> <player?>", "messages all players or one");
	}

	public Execute(player: Player, args: string[]): void {
		if ($CLIENT) return;
		CommandManager.Get().logger.Send(`${player.username} ran notify command with args ${args.join(", ")}`);
		if (!CommandManager.Get().IsAuthorized(player, AuthLevel.Tester)) return;
		// Get the parameter if it was sent
		let msg: string | undefined = undefined;
		let target: Player | undefined = undefined;
		if (args.size() > 0) {
			msg = args[0];
		}
		if (!msg) return Msg.Send(player, "Invalid message!");
		if (args.size() > 1) {
			target = Airship.Players.FindByUsername(args[1]);
			if (!target) return Msg.Send(player, "Invalid username!");
		}
		target ? Msg.Send(target, msg) : Msg.SendAll(msg);
	}
}