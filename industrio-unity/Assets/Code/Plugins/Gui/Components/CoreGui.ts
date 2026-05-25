import { Bin } from "@Easy/Core/Shared/Util/Bin";
import ToolbarGui from "./Shared/ToolbarGui";
import { SectorArea } from "Code/Plugins/Sector/SectorType";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import PluginManager from "Code/PluginManager/PluginManager";
import PlayersPlugin from "Code/Plugins/Players/PlayersPlugin";
import { GameInfo } from "Code/Data/Build/GameInfo";
import SectorPlugin from "Code/Plugins/Sector/SectorPlugin";
import EventPlugin from "Code/Plugins/Event/EventPlugin";
import InventoryGui from "./Shared/InventoryGui";
import GameManager from "Code/GameManager/GameManager";
import { Airship } from "@Easy/Core/Shared/Airship";
import { Mouse } from "@Easy/Core/Shared/UserInput";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import CraftingGui from "./Shared/CraftingGui";
import { RecipeList } from "Code/Data/Classes/Recipe";

@AirshipComponentMenu("Industrio/Gui/Core Gui")
export default class CoreGui extends AirshipBehaviour {
    @NonSerialized()
    public toolbar?: ToolbarGui;
    @NonSerialized()
    public inventory?: InventoryGui;
    @NonSerialized()
    public crafting?: CraftingGui;
    public crosshair: GameObject;
    public homeButton: GameObject;
    public version: TMP_Text;

    public isCoreOpen: boolean = false;

    private bin = new Bin();
    private guiBin: Bin;

    public UpdateViewMode(mode: "Orbit" | "Locked"): void {
        if (mode === "Locked") this.crosshair.SetActive(true);
        if (mode === "Orbit") this.crosshair.SetActive(false);
    }

    public Awake(): void {
        if (!$CLIENT) return;
        this.guiBin = this.bin.Extend();
        this.version.text = GameInfo.NamedVersionText;
        const area = PluginManager.Get().GetOrCreatePlugin(SectorPlugin).container.GetKey("area");
        if (area === SectorArea.Hub) {
            this.homeButton.SetActive(true);
            this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(
                this.homeButton, 
                () => PluginManager.Get().GetOrCreatePlugin(PlayersPlugin).SwitchServerTypeFromClient(SectorArea.PlayerZones)
            ));
        }

        this.UpdateViewMode(PluginManager.Get().GetOrCreatePlugin(EventPlugin).viewMode);
        this.OpenCore();
        this.bin.Add(PluginManager.Get().GetOrCreatePlugin(EventPlugin).onViewModeChanged.Connect((mode) => this.UpdateViewMode(mode)));
    }

    public Reset(): boolean {
        if (!PluginManager.Get().GetOrCreatePlugin(EventPlugin).GetMenuInputEnabled()) return false;
        this.isCoreOpen = false;
        this.guiBin.Clean();
        WaitFrame();
        if (this.toolbar) {
            Destroy(this.toolbar.gameObject);
            this.toolbar = undefined;
        }
        if (this.inventory) {
            Destroy(this.inventory.gameObject);
            this.inventory = undefined;
        }
        if (this.crafting) {
            Destroy(this.crafting.gameObject);
            this.crafting = undefined;
        }
        return true;
    }

    public OpenCore(): void {
        if (!this.Reset()) return;
        this.toolbar = Instantiate(GameManager.Get().guis.Toolbar, this.gameObject.transform).GetAirshipComponent<ToolbarGui>()!;
        this.toolbar.Initialize(this.gameObject.transform);
        this.guiBin.Add(this.toolbar.onOpenInventory.Connect(() => this.OpenInventory()));
        this.guiBin.Add(Airship.Input.OnDown("Open Inventory").Connect(() => this.OpenInventory()));
        this.isCoreOpen = true;
    }

    public OpenInventory(): void {
        if (!this.Reset()) return;
        this.guiBin.Add(PluginManager.Get().GetOrCreatePlugin(EventPlugin).AddInputDisabler());
        this.inventory = Instantiate(GameManager.Get().guis.InventoryGui, this.gameObject.transform).GetAirshipComponent<InventoryGui>()!;
        this.inventory.Initialize(this.gameObject.transform);
        this.guiBin.Add(this.inventory.onClose.Connect(() => this.OpenCore()));
        this.guiBin.Add(Airship.Input.OnDown("Open Inventory").Connect(() => this.OpenCore()));
        this.guiBin.Add(Mouse.AddUnlocker());
    }

    public OpenCrafting(recipeList: RecipeList): void {
        if (!this.Reset()) return;
        this.guiBin.Add(PluginManager.Get().GetOrCreatePlugin(EventPlugin).AddInputDisabler());
        this.crafting = Instantiate(GameManager.Get().guis.CraftingGui, this.gameObject.transform).GetAirshipComponent<CraftingGui>()!;
        this.crafting.Initialize(this.gameObject.transform, recipeList);
        this.guiBin.Add(this.crafting.onClose.Connect(() => this.OpenCore()));
        this.guiBin.Add(Mouse.AddUnlocker());
    }

    protected OnDestroy(): void {
        if (!$CLIENT) return;
        this.bin.Clean();
    }
}