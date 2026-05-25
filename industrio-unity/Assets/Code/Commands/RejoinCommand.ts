import { ChatCommand } from "@Easy/Core/Shared/Commands/ChatCommand";
import { Player } from "@Easy/Core/Shared/Player/Player";
import GameManager from "Code/GameManager/GameManager";
import { Sector, SectorArea } from "Code/Plugins/Sector/SectorType";

export class RejoinCommand extends ChatCommand {
	constructor() {
		super("rejoin", ["rejoin"], "/rejoin", "Makes you rejoin in a new server");
	}

	public Execute(player: Player): void {
		if ($CLIENT) return;
		const data = GameManager.Get().GetServerType();
		GameManager.Get().TransferPlayerToServer(player, data?.sector ?? Sector.Industria, data?.area ?? SectorArea.PlayerZones)
	}
}