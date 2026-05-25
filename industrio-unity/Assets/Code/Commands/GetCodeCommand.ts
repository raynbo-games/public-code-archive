import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Game } from "@Easy/Core/Shared/Game";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { CodeGenerator } from "Code/Utility/CodeGenerator";

export class GetCodeCommand extends ChatCommand {
	constructor() {
		super("code", ["code"], "/code <ttl: number = 600>", "Gives you a temp code for other players to use to join you with an optional parameter for seconds the code lasts");
	}

	public Execute(player: Player, args: string[]): void {
		if ($CLIENT) return;
		let ttl = 600;
		if (args.size() >= 1 && tonumber(ttl) !== undefined) ttl = tonumber(ttl)!; 
		const code = CodeGenerator.GetOrCreatePlayerCode(player, ttl);
		Game.BroadcastMessage(`Generated code for ${player.username}: ${code}`);
	}
}