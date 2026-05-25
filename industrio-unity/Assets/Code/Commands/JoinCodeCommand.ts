import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Game } from "@Easy/Core/Shared/Game";
import { Player } from "@Easy/Core/Shared/Player/Player";
import GameManager from "Code/GameManager/GameManager";

export class JoinCodeCommand extends ChatCommand {
	constructor() {
		super("join", ["join"], ".join <code>", "joins a code");
	}

	public Execute(player: Player, args: string[]): void {
        if ($CLIENT) return;
		if (args.size() < 1) return
		const success = GameManager.Get().TransferPlayerToCode(player, args[0]);
		Game.BroadcastMessage(success ? `${player.username} is joining code: ${args[0]}` : `Cannot join code: ${args[0]}`);
	}
}