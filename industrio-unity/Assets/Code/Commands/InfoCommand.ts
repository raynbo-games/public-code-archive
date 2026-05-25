import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Game } from "@Easy/Core/Shared/Game";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { GameInfo } from "Code/Data/Build/GameInfo";
import { MiscData } from "Code/Data/Build/MiscData";

export class InfoCommand extends ChatCommand {
	constructor() {
		super("info", ["info"], "/info", "shows game info");
	}

	public Execute(player: Player, args: string[]): void {
        if ($CLIENT) return;
		Game.BroadcastMessage(
			`Game Information...
Game Version: 
${GameInfo.NamedVersionText}
Item Count: 
${MiscData.ItemCount}
Block Count: 
${MiscData.BlockCount}
Bench Count: 
${MiscData.BenchCount}
Recipe Count: 
${MiscData.RecipeCount}
Item Tag Count: 
${MiscData.ItemTagCount}
Tool Type Count: 
${MiscData.ToolTypeCount}
Tool Count: 
${MiscData.ToolCount}
			`
		);
	}
}