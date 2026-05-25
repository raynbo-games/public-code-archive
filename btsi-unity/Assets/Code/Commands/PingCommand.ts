import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import SoundManager, { SoundType } from "@RaynboGames/Core/Code/SoundManager";
import { AuthLevel } from "../AuthLevel";
import Msg from "../PlayerGui/Msg";
import { Airship } from "@Easy/Core/Shared/Airship";
import CommandManager from "./CommandManager";

export class PingCommand extends ChatCommand {
	constructor() {
		// command name, alias, usage hints, and description
		super("ping", ["ping"], "<username?: string>", "pings a user");
	}

	// Player that sent the command and the variables passed through as string arguments
	public Execute(player: Player, args: string[]): void {
		if ($CLIENT) return;
		CommandManager.Get().logger.Send(`${player.username} ran ping command with args ${args.join(", ")}`);
		if (!CommandManager.Get().IsAuthorized(player, AuthLevel.Tester)) return;

		let target: Player | undefined = undefined;
		if (args.size() > 0) {
			target = Airship.Players.FindByUsername(args[0]);
		}
		SoundManager.Get().PlayAudio("Ping", SoundType.Master, undefined, undefined, target);
		target ? Msg.Send(target, "You have been pinged!") : Msg.SendAll("You have been pinged!");
	}
}