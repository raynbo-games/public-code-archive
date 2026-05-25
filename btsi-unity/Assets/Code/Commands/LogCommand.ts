import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { AuthLevel } from "../AuthLevel";
import Msg from "../PlayerGui/Msg";
import { Airship } from "@Easy/Core/Shared/Airship";
import CommandManager from "./CommandManager";
import SystemManager from "Code/SystemManager/SystemManager";

export class LogCommand extends ChatCommand {
	constructor() {
		// command name, alias, usage hints, and description
		super("log", ["log"], "<username?: string>", "prints a log of ether server or a client");
	}

	// Player that sent the command and the variables passed through as string arguments
	public Execute(player: Player, args: string[]): void {
		if ($CLIENT) return;
		CommandManager.Get().logger.Send(`${player.username} ran log command with args ${args.join(", ")}`);
		if (!CommandManager.Get().IsAuthorized(player, AuthLevel.Tester)) return;

		let target: Player | undefined = undefined;
		if (args.size() > 0) {
			target = Airship.Players.FindByUsername(args[0]);
			if (!target) return Msg.Send(player, `Invalid player`);
		}
		print(SystemManager.Get().GetLogs(target));
		Msg.Send(player, `Printed logs for ${target?.username ?? 'server'} in the server console`);
	}
}