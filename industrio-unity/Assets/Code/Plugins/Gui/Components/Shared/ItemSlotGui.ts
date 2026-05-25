import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CreateTooltip } from "./Funcs/CreateTooltip";
import { Item } from "Code/Data/Classes/Item";
import { Items } from "Code/Data/Build/Items";
import GameManager from "Code/GameManager/GameManager";
import SelectableGui from "./SelectableGui";
import { Signal } from "@Easy/Core/Shared/Util/Signal";

@AirshipComponentMenu("Industrio/Gui/Shared/Item Slot Gui")
export default class ItemSlotGui extends AirshipBehaviour {
    private bin = new Bin();
    private tooltip: (() => void) | undefined = undefined;
    public item: Item | undefined = undefined;
    @NonSerialized()
    public slotId: string;
    public quantityText: TMP_Text;
    public slotIdText: TMP_Text;
    public icon: RawImage;
    public background: GameObject;
    @NonSerialized()
    public selector: SelectableGui;

    public onSelected: Signal;
    public onHovered: Signal<boolean>;

    @Client()
    public Initialize(core: Transform, slotId: string, item: number, quantity?: number): void {
        this.selector = this.gameObject.AddAirshipComponent<SelectableGui>();
        this.onSelected = this.selector.onSelected;
        this.onHovered = this.selector.onHovered;
        this.slotId = slotId;
        this.slotIdText.text = this.slotId;
        this.ChangeItemAndQuantity(item, quantity);
        this.selector.background = this.background;
        this.selector.Initialize();
        this.bin.Add(this.selector.onHovered.Connect((status) => {
            if (status) {
                if (!this.item) return;
                this.tooltip = CreateTooltip(this.item.name, `${this.item.description}\n${this.item.tooltip}`, core, 10);
            } else {
                if (this.tooltip) this.tooltip();
            }
        }));
    }

    @Client()
    protected OnDestroy(): void {
        this.bin.Clean();
        if (this.tooltip) this.tooltip();
    }

    @Client()
    public ChangeItemAndQuantity(item: number, quantity?: number): void {
        this.ChangeItem(item);
        this.ChangeQuantity(quantity);
    }

    @Client()
    public ChangeItem(item: number): void {
        this.item = item !== 0 ? Items.FromID(item) : undefined;
        if (item === 0) {
            this.icon.texture = GameManager.Get().guis.EmptyTexture;
            return;
        }
        this.icon.texture = this.item?.icon ?? GameManager.Get().guis.MissingItemTexture;
    }

    @Client()
    public ChangeQuantity(quantity?: number): void {
        this.quantityText.text = quantity ? `${quantity}` : "";
    }
}