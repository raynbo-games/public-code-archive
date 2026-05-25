import { Airship } from "@Easy/Core/Shared/Airship";
import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import PlayerManager from "../PlayerManager/PlayerManager";
import { AuthLevel } from "../AuthLevel";
import Msg from "../PlayerGui/Msg";
import PlotManager from "Code/Plot/PlotManager";
import Plot from "Code/Plot/Plot";
import CommandManager from "./CommandManager";

export class ValueCommand extends ChatCommand {
	constructor() {
		// command name, alias, usage hints, and description
		super("value", ["value"], "<username?: string>", "Gets the value of someones plot");
	}

	// Player that sent the command and the variables passed through as string arguments
	public Execute(player: Player, args: string[]): void {
		if ($CLIENT) return;
		CommandManager.Get().logger.Send(`${player.username} ran value command with args ${args.join(", ")}`);
		// Get the parameter if it was sent
		let username = ""
		if(args.size() > 0){
			username = args[0];
		} else {
			username = player.username;
		}

		const targetPlayer = Airship.Players.FindByUsername(username);
		if (!targetPlayer) return Msg.Send(player, "No user found!");

		const authLevel = PlayerManager.Get().GetPlayerDataValue(player.userId, "authLevel");
		if (authLevel < AuthLevel.Tester && targetPlayer !== player) return Msg.Send(player, "You can only use this on yourself! (Tester and up can use it on everyone)");

		const plot = PlotManager.Get().GetPlayerPlot(targetPlayer);
		if (!plot) return Msg.Send(player, "Player does not have a plot!");
		if (!plot.data) return Msg.Send(player, "Player plot has invalid data!");

		const value = math.round(Plot.GetPlotValue(plot.data));

		Msg.Send(player, `${targetPlayer.username} has a plot value of ${value} resources.`);
	}
}