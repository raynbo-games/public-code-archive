import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CreateTooltip } from "./Funcs/CreateTooltip";
import GameManager from "Code/GameManager/GameManager";
import SelectableGui from "./SelectableGui";
import { Signal } from "@Easy/Core/Shared/Util/Signal";
import { Recipe } from "Code/Data/Classes/Recipe";

@AirshipComponentMenu("Industrio/Gui/Shared/Crafting Recipe Gui")
export default class CraftingRecipeGui extends AirshipBehaviour {
    private bin = new Bin();
    private tooltip: (() => void) | undefined = undefined;
    public recipe: Recipe;
    
    public itemIcon: RawImage;
    public craftableIndicator: GameObject;
    public background: GameObject;
    @NonSerialized()
    public selector: SelectableGui;
    @NonSerialized()
    public isCraftable: boolean;
    @NonSerialized()
    public maxCraftable: number

    public onSelected: Signal;
    public onHovered: Signal<boolean>;

    @Client()
    public SetMaxCraft(maxCraftable: number): void {
        this.maxCraftable = maxCraftable;
        this.isCraftable = maxCraftable >= 1;
        this.craftableIndicator.SetActive(this.isCraftable);
    }

    @Client()
    public Initialize(core: Transform, recipe: Recipe, maxCraftable: number): void {
        this.SetMaxCraft(maxCraftable);
        this.recipe = recipe;
        this.selector = this.gameObject.AddAirshipComponent<SelectableGui>();
        this.onSelected = this.selector.onSelected;
        this.onHovered = this.selector.onHovered;
        this.selector.background = this.background;
        this.selector.Initialize();
        this.bin.Add(this.selector.onHovered.Connect((status) => {
            if (status) {
                this.tooltip = CreateTooltip(this.recipe.item.name, `${this.recipe.item.description}\n${this.recipe.item.tooltip}`, core, 10);
            } else {
                if (this.tooltip) this.tooltip();
            }
        }));
        this.itemIcon.texture = recipe.item.icon ?? GameManager.Get().guis.MissingItemTexture;
    }

    @Client()
    protected OnDestroy(): void {
        this.bin.Clean();
        if (this.tooltip) this.tooltip();
    }
}