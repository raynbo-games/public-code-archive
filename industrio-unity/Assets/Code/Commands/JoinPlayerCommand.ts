import { Platform } from "@Easy/Core/Shared/Airship";
import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Game } from "@Easy/Core/Shared/Game";
import { Player } from "@Easy/Core/Shared/Player/Player";
import GameManager from "Code/GameManager/GameManager";

export class JoinPlayerCommand extends ChatCommand {
	constructor() {
		super("player", ["player"], "/player <player: string>", "joins a player");
	}

	public Execute(player: Player, args: string[]): void {
        if ($CLIENT) return;
		if (args.size() < 1) args.push(player.username);
		const res = Platform.Server.User.GetUserByUsername(args[0]).await();
		if (!res[0]) return Game.BroadcastMessage(`Cannot join user: ${args[0]}`);
		if (!res[1]) return Game.BroadcastMessage(`Cannot join user: ${args[0]}`);
		const success = GameManager.Get().TransferPlayerToUserId(player, res[1].uid);
		Game.BroadcastMessage(success ? `${player.username} is joining user: ${res[1].username}` : `Cannot join user: ${args[0]}`);
	}
}