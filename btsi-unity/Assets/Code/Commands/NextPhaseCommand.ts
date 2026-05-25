import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import PlayerManager from "../PlayerManager/PlayerManager";
import { AuthLevel } from "../AuthLevel";
import Msg from "../PlayerGui/Msg";
import RoundManager from "Code/GameManager/RoundManager";
import CommandManager from "./CommandManager";

export const ValidGiveFields: string[] = ["resources", "gems", "xp"];

export class NextPhaseCommand extends ChatCommand {
	constructor() {
		// command name, alias, usage hints, and description
		super("next", ["next"], "", "skips to the next round phase");
	}

	// Player that sent the command and the variables passed through as string arguments
	public Execute(player: Player): void {
		if ($CLIENT) return;
		CommandManager.Get().logger.Send(`${player.username} ran next command}`);
		if (!CommandManager.Get().IsAuthorized(player, AuthLevel.Tester)) return;
		RoundManager.Get().NextRoundPhase();
		Msg.Send(player, `Skipped to the next round phase`);
	}
}