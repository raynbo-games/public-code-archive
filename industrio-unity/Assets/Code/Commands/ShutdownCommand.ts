import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import GameManager from "Code/GameManager/GameManager";

export class ShutdownCommand extends ChatCommand {
	constructor() {
		super("shutdown", ["shutdown"], "", "Simulates shutdown of server");
	}

	public Execute(player: Player, args: string[]): void {
        if (player.orgRoleName !== "Owner") throw error("Only owner can shutdown server!")
		if ($CLIENT) return;
		if (args.size() > 0) return GameManager.Get().ShutdownServer(args.join(" "));
		GameManager.Get().ShutdownServer();
	}
}