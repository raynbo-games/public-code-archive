import { Game } from "@Easy/Core/Shared/Game";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import StatusBarGui from "./StatusBarGui";
import ItemSlotGui from "./ItemSlotGui";
import GameManager from "Code/GameManager/GameManager";
import PluginManager from "Code/PluginManager/PluginManager";
import PlayersPlugin from "Code/Plugins/Players/PlayersPlugin";
import UserPlugin from "Code/Plugins/Players/User/UserPlugin";
import SelectableGui from "./SelectableGui";
import EventPlugin from "Code/Plugins/Event/EventPlugin";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import { Signal } from "@Easy/Core/Shared/Util/Signal";

@AirshipComponentMenu("Industrio/Gui/Shared/Toolbar Gui")
export default class ToolbarGui extends AirshipBehaviour {
    public healthBar: StatusBarGui;
    public slotContainer: Transform;
    public inventorySelector: SelectableGui;

    public slots: Map<string, ItemSlotGui>;

    public onOpenInventory = new Signal();

    private bin = new Bin();
    private user: UserPlugin;
    private slotConns = new Map<string, () => void>();
    private core: Transform;

    @Client()
    public Initialize(core: Transform): void {
        this.core = core;
        this.user = PluginManager.Get().GetOrCreatePlugin(PlayersPlugin).GetUser(Game.localPlayer);
        this.InitializeHealthBar();
        this.InitializeSlots();
    }

    @Client()
    public InitializeHealthBar(): void {
        const initialMaxHealth = Game.localPlayer.character !== undefined ? Game.localPlayer.character.GetMaxHealth() : 100;
        const initialHealth = Game.localPlayer.character !== undefined ? Game.localPlayer.character.GetHealth() : 0;
        this.healthBar.Initialize(`${math.round(initialHealth)}/${math.round(initialMaxHealth)}`, (initialHealth / initialMaxHealth) * 100);
        this.bin.Add(Game.localPlayer.ObserveCharacter((char) => {
            const charBin = this.bin.Extend();
            if (!char) return;
            let maxHealth = char.GetMaxHealth();
            charBin.Add(char.onHealthChanged.Connect((health) => {
                this.healthBar.QueueUpdate(`${math.round(health)}/${math.round(maxHealth)}`, health / maxHealth * 100);
            }));
            charBin.Add(char.onMaxHealthChanged.Connect((max) => {
                maxHealth = max;
            }));
            return () => charBin.Clean();
        }));
    }

    @Client()
    public InitializeSlots(): void {
        this.slots = new Map<string, ItemSlotGui>();
        for (let i = 1; i <= 8; i++) {
            const gui = Instantiate(GameManager.Get().guis.ItemSlotGui, this.slotContainer).GetAirshipComponent<ItemSlotGui>()!;
            this.slots.set(tostring(i)!, gui);
        }
        this.inventorySelector.Initialize();
        const inventorySlot = this.inventorySelector.gameObject.transform;
        inventorySlot.SetParent(GameManager.Get().gameObject.transform);
        inventorySlot.SetParent(this.slotContainer);
        this.bin.Add(this.inventorySelector.onSelected.Connect(() => this.onOpenInventory.Fire()));

        this.bin.Add(this.user.container.onMapUpdated.Connect((key, mapKey, itemId) => {
            if (key !== "toolbar") return;
            if (mapKey === "A") {
                this.slots.forEach((slot) => slot.selector.UnSelect());
                if (itemId === 0) return;
                this.slots.get(tostring(itemId))!.selector.Select();
                return;
            }
            this.UpdateSlotItem(mapKey, this.slots.get(mapKey)!, itemId as number);
        }));

        const toolbar = this.user.container.GetKey("toolbar");
        this.slots.forEach((gui, key) => {
            const itemId = toolbar.get(key) ?? 0;
            gui.Initialize(this.core, key, itemId, itemId === 0 ? undefined : this.user.inventory.GetQuantity(itemId));
            this.UpdateSlotItem(key, gui, itemId);
            gui.onSelected.Connect(() => {
                if (this.user.container.GetMapKey("toolbar", "A") === tonumber(gui.slotId)) {
                    this.user.container.SetMapKey("toolbar", "A", 0);
                } else {
                    this.user.container.SetMapKey("toolbar", "A", tonumber(gui.slotId));
                }
            });
        });

        this.bin.Add(PluginManager.Get().GetOrCreatePlugin(EventPlugin).onToolbarSlotSelected.Connect((slot) => {
            if (this.user.container.GetMapKey("toolbar", "A") === slot) {
                    this.user.container.SetMapKey("toolbar", "A", 0);
                } else {
                    this.user.container.SetMapKey("toolbar", "A", slot);
                }
        }));
        const initialSlot = toolbar.get("A");
        if (initialSlot !== 0) {
            this.user.container.SetMapKey("toolbar", "A", 0);
            WaitFrame();
            this.user.container.SetMapKey("toolbar", "A", initialSlot);
        }
    }

    @Client()
    private UpdateSlotItem(slotId: string, slot: ItemSlotGui, itemId: number): void {
        this.slotConns.get(slotId)?.();
        this.slotConns.delete(slotId);

        const quantity = itemId === 0 ? undefined : this.user.inventory.GetQuantity(itemId);
        slot.ChangeItemAndQuantity(itemId, quantity);

        if (itemId === 0) return;
        const slotBin = this.bin.Extend();
        slotBin.Add(this.user.inventory.TrackQuantity(itemId, (quantity) => {
            if (quantity === 0) {
                this.user.container.SetMapKey("toolbar", slotId, 0);
                this.slotConns.get(slotId)?.();
                this.slotConns.delete(slotId);
            }
            slot.ChangeQuantity(quantity);
        }));
        this.slotConns.set(slotId, () => slotBin.Clean());
    }

    @Client()
    protected OnDestroy(): void {
        this.bin.Clean();
        this.slots.forEach((gui) => {
            Destroy(gui.gameObject);
        });
        this.slotConns.clear();
    }
}