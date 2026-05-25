import { Game } from "@Easy/Core/Shared/Game";
import ProximityPrompt from "@Easy/Core/Shared/Input/ProximityPrompts/ProximityPrompt";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import PluginManager from "Code/PluginManager/PluginManager";
import EventPlugin from "Code/Plugins/Event/EventPlugin";
import PlayersPlugin from "Code/Plugins/Players/PlayersPlugin";
import { SectorArea } from "Code/Plugins/Sector/SectorType";

@AirshipComponentMenu("Industrio/Components/Blocks/Harvestable")
export default class HarvestableComponent extends AirshipBehaviour {
    public prompt: ProximityPrompt;
    private bin = new Bin();

    protected Awake(): void {
        if (!$CLIENT) return;
        const zone = PluginManager.Get().GetOrCreatePlugin(PlayersPlugin).GetUserActiveZone(Game.localPlayer);
        if (zone && zone[0] === SectorArea.Hub) return Destroy(this.prompt.gameObject);
        this.bin.Add(this.prompt.onActivated.Connect(() => {
            PluginManager.Get().GetOrCreatePlugin(EventPlugin).FireHarvestCrop(this.gameObject.transform.position.sub(new Vector3(0.5, 0.5, 0.5)));
        }));
    }

    protected OnDestroy(): void {
        this.bin.Clean();
    }
}