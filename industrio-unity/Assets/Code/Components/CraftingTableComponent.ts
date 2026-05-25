import ProximityPrompt from "@Easy/Core/Shared/Input/ProximityPrompts/ProximityPrompt";
import { RecipeLists } from "Code/Data/Build/RecipeLists";
import PluginManager from "Code/PluginManager/PluginManager";
import CoreGui from "Code/Plugins/Gui/Components/CoreGui";
import GuiPlugin from "Code/Plugins/Gui/GuiPlugin";

@AirshipComponentMenu("Industrio/Components/Blocks/Crafting Table")
export default class CraftingTableComponent extends AirshipBehaviour {
	public proximity: ProximityPrompt;
    public blockName: string;

	protected Awake(): void {
        this.proximity.onActivated.Connect(() => {
            if (PluginManager.Get().GetOrCreatePlugin(GuiPlugin).coreGui?.GetAirshipComponent<CoreGui>()?.crafting) {
                PluginManager.Get().GetOrCreatePlugin(GuiPlugin).coreGui?.GetAirshipComponent<CoreGui>()?.OpenCore();
                return;
            }
            if (!PluginManager.Get().GetOrCreatePlugin(GuiPlugin).coreGui?.GetAirshipComponent<CoreGui>()?.isCoreOpen) return;
            PluginManager.Get().GetOrCreatePlugin(GuiPlugin).coreGui?.GetAirshipComponent<CoreGui>()?.OpenCrafting(RecipeLists.GetFromSystemName(this.blockName)!);
        });
    }
}