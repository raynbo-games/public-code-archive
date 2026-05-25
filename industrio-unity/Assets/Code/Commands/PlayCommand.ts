import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import PluginManager from "Code/PluginManager/PluginManager";
import SoundPlugin, { SoundType } from "Code/Plugins/Sound/SoundPlugin";

export class PlayCommand extends ChatCommand {
	constructor() {
		super("play", ["play"], "/play <audioName>", "plays audio");
	}

	public Execute(player: Player, args: string[]): void {
		if ($CLIENT) return;
		if (args[0]) {
			PluginManager.Get().GetOrCreatePlugin(SoundPlugin).PlayAudio(args[0], SoundType.Entity);
		}
	}
}