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
import CraftingRecipeGui from "./CraftingRecipeGui";
import { Recipe, RecipeList } from "Code/Data/Classes/Recipe";
import { Item } from "Code/Data/Classes/Item";
import { Items } from "Code/Data/Build/Items";
import EventPlugin from "Code/Plugins/Event/EventPlugin";
import { HashUtil } from "Code/Utility/HashUtil";

@AirshipComponentMenu("Industrio/Gui/Shared/Crafting Gui")
export default class CraftingGui extends AirshipBehaviour {
    public recipeContainer: Transform;
    public hiddenContainer: Transform;
    public closeButton: GameObject;

    public search: TMP_InputField;

    public allSort: GameObject;
    public blockSort: GameObject;
    public cropSort: GameObject;
    public foodSort: GameObject;
    public toolSort: GameObject;
    public machineSort: GameObject;
    public miscSort: GameObject;
    public craftableSort: GameObject;
    @NonSerialized()
    public isCraftableSortActive: boolean = false;

    public onClose = new Signal();

    public recipeItemIcon: RawImage;
    public recipeItemName: TMP_Text;

    public recipeInputIcon_0: RawImage;
    public recipeInputName_0: TMP_Text;
    public recipeInputQuantity_0: TMP_Text;

    public recipeInputIcon_1: RawImage;
    public recipeInputName_1: TMP_Text;
    public recipeInputQuantity_1: TMP_Text;

    public recipeInputIcon_2: RawImage;
    public recipeInputName_2: TMP_Text;
    public recipeInputQuantity_2: TMP_Text;

    public craftButton: GameObject;
    public addQuantity: GameObject;
    public removeQuantity: GameObject;
    public quantityInput: TMP_InputField;

    private slots: CraftingRecipeGui[] = [];
    private slotConns: Map<InventoryItemSlotGui, () => void> = new Map<InventoryItemSlotGui, () => void>()
    private core: Transform;
    private user: UserPlugin;
    private bin = new Bin();

    private activeSort: HoverableGui;
    private validTags?: Constructor<ItemTag>[] = undefined;
    private searchString: string = "";

    private quantity: number = 1;

    private recipe: Recipe | undefined = undefined;
    private maxQuantity: number = 0;

    private sortTags: Constructor<ItemTag>[] = [];


    @Client()
    public Initialize(core: Transform, recipeList: RecipeList): void {
        this.core = core;
        this.user = PluginManager.Get().GetOrCreatePlugin(PlayersPlugin).GetUser(Game.localPlayer);
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.closeButton, () => {
            Destroy(this.gameObject);
            this.onClose.Fire();
        }));

        this.activeSort = this.allSort.GetAirshipComponent<HoverableGui>()!;
        this.activeSort.Select();

        this.bin.Add(this.search.onSelect.Connect(() => {
            const conn = PluginManager.Get().GetOrCreatePlugin(EventPlugin).AddInputDisabler(true);
            this.bin.Add(conn);
            this.bin.Add(this.search.onDeselect.Once(() => conn()));
        }));

        this.search.onValueChanged.Connect(() => {
            this.searchString = this.search.text.lower();
            this.SortSlots();
        })

        this.InitializeSortButton(this.allSort);
        this.InitializeSortButton(this.blockSort, [ItemTags.Block]);
        this.InitializeSortButton(this.cropSort, [ItemTags.Crop]);
        this.InitializeSortButton(this.foodSort);
        this.InitializeSortButton(this.toolSort, [ItemTags.Tool]);
        this.InitializeSortButton(this.machineSort, [ItemTags.Machine]);
        this.InitializeSortButton(this.miscSort, []);
        this.InitializeCraftableSortButton();

        recipeList.recipes.forEach((recipe) => {
            const gui = Instantiate(GameManager.Get().guis.CraftingItemGui, this.recipeContainer).GetAirshipComponent<CraftingRecipeGui>()!;
            this.slots.push(gui);
            const maxQuantity = this.user.inventory.MaxQuantityTakeMany(recipe.GetCraftInput(1));
            gui.Initialize(this.core, recipe, maxQuantity);
            this.bin.Add(gui.onSelected.Connect(() => this.SetRecipe(gui)));
            if (!this.slots.isEmpty()) this.SetRecipe(this.slots[0]);
        });

        this.bin.Add(this.quantityInput.onValueChanged.Connect((value) => {
            const quantity = tonumber(value);
            if (!quantity) return true;
            else if (quantity > this.maxQuantity) this.quantity = this.maxQuantity;
            else if (quantity < math.min(1, this.maxQuantity)) this.quantity = math.min(1, this.maxQuantity);
            else return;
            this.quantityInput.text = tostring(this.quantity);
        }));

        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.addQuantity, () => {
            if (Input.GetKey(KeyCode.LeftControl)) this.quantity = this.maxQuantity;
            else this.quantity += this.GetChangeQuantity();
            if (this.quantity > this.maxQuantity) this.quantity = this.maxQuantity;
            this.quantityInput.text = tostring(this.quantity);
        }));

        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.removeQuantity, () => {
            if (Input.GetKey(KeyCode.LeftControl)) this.quantity = math.min(1, this.maxQuantity);
            else this.quantity -= this.GetChangeQuantity();
            if (this.quantity < math.min(1, this.maxQuantity)) this.quantity = math.min(1, this.maxQuantity);
            this.quantityInput.text = tostring(this.quantity);
        }));

        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.craftButton, () => {
            const index = this.slots.findIndex((gui) => gui.recipe === this.recipe);
            if (this.quantity > 0) {
                const res = PluginManager.Get().GetOrCreatePlugin(EventPlugin).FireCraftRecipe(recipeList.id, index, this.quantity);
                if (!res) return;
                this.slots.forEach((gui2, guiIndex) => {
                    gui2.SetMaxCraft(this.user.inventory.MaxQuantityTakeMany(recipeList.recipes[guiIndex].GetCraftInput(1)));
                });
                this.SetRecipe(this.slots.find((gui) => gui.recipe === this.recipe)!);
            }
        }));

        this.SortSlots();
    }

    private lastChange = 0;
    private changes = 0;

    @Client()
    private GetChangeQuantity(): number {
        let quantity = 1;
        if (this.lastChange > os.time() - 0.5) {
            this.changes += 1;
            if (this.changes > 10) quantity = 5;
            if (this.changes > 15) quantity = 100;
        } else this.changes = 1;
        this.lastChange = os.time();
        return quantity;
    }

    @Client()
    private SetInputItem(i: number, item?: Item, quantity?: number) {
        (this[`recipeInputIcon_${i}` as keyof this] as RawImage).texture = item !== undefined ? item.icon ?? GameManager.Get().guis.MissingItemTexture : GameManager.Get().guis.EmptyTexture;
        (this[`recipeInputName_${i}` as keyof this] as TMP_Text).text = item?.name ?? "";
        (this[`recipeInputQuantity_${i}` as keyof this] as TMP_Text).text = item ? `${this.user.inventory.GetQuantity(item.id)}/${quantity}` : "";
    }

    @Client()
    public SetRecipe(gui: CraftingRecipeGui): void {
        this.recipeItemIcon.texture = gui.recipe.item.icon ?? GameManager.Get().guis.MissingItemTexture;
        this.recipeItemName.text = gui.recipe.item.name;
        for (let i = 0; i < 3; i++) this.SetInputItem(i);
        for (let i = 0; i < math.min(3, gui.recipe.inputs.size()); i++) this.SetInputItem(i, Items.FromID(gui.recipe.inputs[i][0]), gui.recipe.inputs[i][1]);
        this.recipe = gui.recipe;
        this.maxQuantity = gui.maxCraftable;
        this.quantityInput.text = tostring(math.min(gui.maxCraftable, 1));
        this.quantity = math.min(gui.maxCraftable, 1);
    }

    @Client()
    public CheckSlot(slot: CraftingRecipeGui): void {
        if (this.gameObject.IsDestroyed()) return;
        if (this.isCraftableSortActive && !slot.isCraftable) {
            slot.gameObject.transform.SetParent(this.hiddenContainer);
            return;
        }
        if (this.searchString !== "" && !slot.recipe.item.name.lower().includes(this.searchString)) {
            slot.gameObject.transform.SetParent(this.hiddenContainer);
            return;
        }
        if (!this.validTags) {
            slot.gameObject.transform.SetParent(this.recipeContainer);
            return;
        }
        if (this.validTags.isEmpty()) {
            if (slot.recipe.item.tags.find((t) => this.sortTags.includes(t))) slot.gameObject.transform.SetParent(this.hiddenContainer);
            else slot.gameObject.transform.SetParent(this.recipeContainer);
            return;
        }
        if (slot.recipe.item.tags.find((t) => this.validTags!.includes(t))) slot.gameObject.transform.SetParent(this.recipeContainer);
        else slot.gameObject.transform.SetParent(this.hiddenContainer);
    }

    @Client()
    public SortSlots(): void {
        this.slots.forEach((gui) => gui.gameObject.transform.SetParent(this.hiddenContainer));

        const sorted = new Map<string, CraftingRecipeGui[]>();

        this.slots.forEach((gui) => {
            let tag = "~N/A";
            const validTags = gui.recipe.item.tags.filter((t) => this.sortTags.includes(t));
            if (validTags.size() !== 0) tag = (ItemTags.FromConstructor(validTags[0]) as ItemTag).systemName;
            if (tag === ItemTags.FromConstructor(ItemTags.Tool).systemName) tag = " " + tag;
            const tagList = sorted.get(tag) ?? [];
            tagList.push(gui);
            sorted.set(tag, tagList);
        });

        sorted.keys().sort((a, b) => HashUtil.IsAlphabeticalFirst(a, b)).forEach((tag) => {
            sorted.get(tag)?.sort((a, b) => HashUtil.IsAlphabeticalFirst(a.recipe.item.systemName ?? "", b.recipe.item.systemName ?? "")).forEach((gui) => {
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
    public InitializeCraftableSortButton(): void {
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.craftableSort, () => {
            const component = this.craftableSort.GetAirshipComponent<HoverableGui>()!;
            if (!this.isCraftableSortActive) {
                component.Select();
                this.isCraftableSortActive = true;
            } else {
                component.Unselect();
                this.isCraftableSortActive = false;
            }
            this.SortSlots();
        }));
    }

    protected OnDestroy(): void {
        this.bin.Clean();
        this.slots.forEach((gui) => {
            Destroy(gui.gameObject);
        })
        this.slotConns.clear();
    }
}