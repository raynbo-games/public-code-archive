import { Airship } from "@Easy/Core/Shared/Airship";
import { Game } from "@Easy/Core/Shared/Game";
import PluginManager from "Code/PluginManager/PluginManager";
import PlayersPlugin from "Code/Plugins/Players/PlayersPlugin";
import { SectorArea } from "Code/Plugins/Sector/SectorType";

@AirshipComponentMenu("Industrio/Components/Blocks/Portal")
export default class PortalComponent extends AirshipBehaviour {
	public area: SectorArea;

	protected OnTriggerEnter(collider: Collider): void {
        if (!$CLIENT) return;
        const char = Airship.Characters.FindByCollider(collider);
        if (!char) return;
		if (char !== Game.localPlayer.character) return;
        PluginManager.Get().GetOrCreatePlugin(PlayersPlugin).SwitchServerTypeFromClient(this.area);
    }
}