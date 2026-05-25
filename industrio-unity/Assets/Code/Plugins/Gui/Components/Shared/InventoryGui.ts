import { Game } from "@Easy/Core/Shared/Game";
import PlayersPlugin from "Code/Plugins/Players/PlayersPlugin";
import PluginManager from "Code/PluginManager/PluginManager";
import UserPlugin from "Code/Plugins/Players/User/UserPlugin";
import GameManager from "Code/GameManager/GameManager";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { Signal } from "@Easy/Core/Shared/Util/Signal";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import InventoryItemSlotGui from "./InventoryItemSlotGui";
import HoverableGui from "./HoverableGui";
import { ItemTag } from "Code/Data/Classes/ItemTag";
import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { ItemTags } from "Code/Data/Build/ItemTags";
import { HashUtil } from "Code/Utility/HashUtil";
import EventPlugin from "Code/Plugins/Event/EventPlugin";

@AirshipComponentMenu("Industrio/Gui/Shared/Inventory Gui")
export default class InventoryGui extends AirshipBehaviour {
    public bagContainer: Transform;
    public toolbarContainer: Transform;
    public hiddenContainer: Transform;
    public closeButton: GameObject;
    public coinsText: TMP_Text;

    public search: TMP_InputField;

    public allSort: GameObject;
    public blockSort: GameObject;
    public cropSort: GameObject;
    public foodSort: GameObject;
    public toolSort: GameObject;
    public machineSort: GameObject;
    public miscSort: GameObject;

    public onClose = new Signal();

    private slots: Map<number, InventoryItemSlotGui> = new Map<number, InventoryItemSlotGui>();
    private toolbarSlots: Map<string, InventoryItemSlotGui> = new Map<string, InventoryItemSlotGui>();
    private core: Transform;
    private user: UserPlugin;
    private bin = new Bin();

    private activeSort: HoverableGui;
    private validTags?: Constructor<ItemTag>[] = undefined;
    private sortTags: Constructor<ItemTag>[] = [];
    private searchString: string = "";


    @Client()
    public Initialize(core: Transform): void {
        this.core = core;
        this.user = PluginManager.Get().GetOrCreatePlugin(PlayersPlugin).GetUser(Game.localPlayer);
        this.coinsText.text = `${math.floor(this.user.container.GetKey("coins") as number)} Coins`;
        this.bin.Add(this.user.container.onUpdated.Connect((key, value) => {
            if (key !== "coins") return;
            this.coinsText.text = `${math.floor(value as number)} Coins`;
        }));
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.closeButton, () => {
            Destroy(this.gameObject);
            this.onClose.Fire();
        }));

        this.activeSort = this.allSort.GetAirshipComponent<HoverableGui>()!;
        this.activeSort.Select();
        this.InitializeSlots();

        this.bin.Add(this.search.onSelect.Connect(() => {
            const conn = PluginManager.Get().GetOrCreatePlugin(EventPlugin).AddInputDisabler(true);
            this.bin.Add(conn);
            this.bin.Add(this.search.onDeselect.Once(() => conn()));
        }));

        this.bin.Add(this.search.onValueChanged.Connect(() => {
            this.searchString = this.search.text.lower();
            this.SortSlots();
        }));

        this.InitializeSortButton(this.allSort);
        this.InitializeSortButton(this.blockSort, [ItemTags.Block]);
        this.InitializeSortButton(this.cropSort, [ItemTags.Crop]);
        this.InitializeSortButton(this.foodSort);
        this.InitializeSortButton(this.toolSort, [ItemTags.Tool]);
        this.InitializeSortButton(this.machineSort, [ItemTags.Machine]);
        this.InitializeSortButton(this.miscSort, []);

        this.SortSlots();
    }

    @Client()
    public CheckSlot(slot: InventoryItemSlotGui): void {
        if (this.gameObject.IsDestroyed()) return;
        if (this.searchString !== "" && !slot.item?.name.lower().includes(this.searchString)) {
            slot.gameObject.transform.SetParent(this.hiddenContainer);
            return;
        }
        if (!this.validTags) {
            slot.gameObject.transform.SetParent(this.bagContainer);
            return;
        }
        if (this.validTags.isEmpty()) {
            if (slot.item!.tags.find((t) => this.sortTags.includes(t))) slot.gameObject.transform.SetParent(this.hiddenContainer);
            else slot.gameObject.transform.SetParent(this.bagContainer);
            return;
        }
        if (slot.item!.tags.find((t) => this.validTags!.includes(t))) slot.gameObject.transform.SetParent(this.bagContainer);
        else slot.gameObject.transform.SetParent(this.hiddenContainer);
    }

    @Client()
    public SortSlots(): void {
        this.slots.forEach((gui) => gui.gameObject.transform.SetParent(this.hiddenContainer));

        const sorted = new Map<string, InventoryItemSlotGui[]>();

        this.slots.values().forEach((gui) => {
            let tag = "~N/A";
            const validTags = gui.item?.tags.filter((t) => this.sortTags.includes(t));
            if (validTags !== undefined && validTags.size() !== 0) tag = (ItemTags.FromConstructor(validTags[0]) as ItemTag).systemName;
            if (tag === ItemTags.FromConstructor(ItemTags.Tool).systemName) tag = " " + tag;
            const tagList = sorted.get(tag) ?? [];
            tagList.push(gui);
            sorted.set(tag, tagList);
        });

        sorted.keys().sort((a, b) => HashUtil.IsAlphabeticalFirst(a, b)).forEach((tag) => {
            sorted.get(tag)?.sort((a, b) => HashUtil.IsAlphabeticalFirst(a.item?.name ?? "", b.item?.name ?? "")).forEach((gui) => {
                this.CheckSlot(gui);
            });
        });
    }
    
    @Client()
    public InitializeSortButton(button: GameObject, validTags?: Constructor<ItemTag>[]): void {
        validTags?.forEach((t) => this.sortTags.push(t));
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(button, () => {
            this.activeSort.Unselect();
            this.activeSort = button.GetAirshipComponent<HoverableGui>()!;
            this.activeSort.Select();
            this.validTags = validTags;
            this.SortSlots();
        }));
    }

    @Client()
    public AddToInventory(itemId: number, skipSort: boolean = false): void {
        if (this.gameObject.IsDestroyed()) return;
        if (itemId === 0) return;
        const quantity = this.user.inventory.GetQuantity(itemId);
        if (quantity === 0) return;
        const gui = Instantiate(GameManager.Get().guis.InventoryItemSlotGui).GetAirshipComponent<InventoryItemSlotGui>()!;
        gui.Initialize(this.core, itemId, quantity);
        this.UpdateSlotItem("Bag", gui, itemId);
        this.slots.set(itemId, gui);
        gui.onSelected.Connect(() => {
            for (let i = 1; i <= 8; i++) {
                if (this.toolbarSlots.get(tostring(i))?.item?.id ?? 0 !== 0) continue;
                const toolbarSlot = this.toolbarSlots.get(tostring(i))!;
                this.UpdateSlotItem("Toolbar", toolbarSlot, itemId);
                this.user.container.SetMapKey("toolbar", tostring(i), itemId);
                Destroy(gui.gameObject);
                this.slots.delete(itemId);
                return;
            }
            const toolbarSlot = this.toolbarSlots.get("8")!;
            this.UpdateSlotItem("Toolbar", toolbarSlot, itemId);
            this.user.container.SetMapKey("toolbar", "8", itemId);
            Destroy(gui.gameObject);
            this.slots.delete(itemId);
        });
        if (!skipSort) this.SortSlots();
    }

    @Client()
    public InitializeSlots(): void {
        for (let i = 1; i <= 8; i++) {
            const gui = Instantiate(GameManager.Get().guis.InventoryItemSlotGui, this.toolbarContainer).GetAirshipComponent<InventoryItemSlotGui>()!;
            this.toolbarSlots.set(tostring(i)!, gui);
        }

        const toolbar = this.user.container.GetKey("toolbar");
        this.toolbarSlots.forEach((gui, key) => {
            const itemId = toolbar.get(tostring(key)!) ?? 0;
            gui.Initialize(this.core, itemId, itemId === 0 ? undefined : this.user.inventory.GetQuantity(itemId));
            this.UpdateSlotItem("Toolbar", gui, itemId);
            gui.onSelected.Connect(() => {
                this.AddToInventory(tonumber(gui.item?.id)!);
                this.UpdateSlotItem("Toolbar", gui, 0);
                this.user.container.SetMapKey("toolbar", tostring(key)!, 0);
            });
        });

        this.user.inventory.container.GetKey("inventory").forEach((quantity, item) => {
            if (quantity === 0) return;
            if (this.toolbarSlots.values().find(s => s.item?.id === tonumber(item)) !== undefined) return;
            this.AddToInventory(tonumber(item)!, true);
        });

        this.user.inventory.container.onMapUpdated.Connect((key, item, value, oldValue) => {
            if (key !== "inventory") return;
            if (!value || value <= 0) return;
            if (oldValue && oldValue !== 0) return;
            if (this.toolbarSlots.values().find(s => s.item?.id === tonumber(item)) !== undefined) return;
            this.AddToInventory(tonumber(item)!);
        });
    }

    @Client()
    private UpdateSlotItem(slotType: "Toolbar" | "Bag", slot: InventoryItemSlotGui, itemId: number): void {
        const quantity = itemId === 0 ? undefined : this.user.inventory.GetQuantity(itemId);
        slot.ChangeItemAndQuantity(itemId, quantity);
    }

    protected OnDestroy(): void {
        this.bin.Clean();
        this.slots.forEach((gui) => {
            Destroy(gui.gameObject);
        })
        this.toolbarSlots.forEach((gui) => {
            Destroy(gui.gameObject);
        });
    }
}