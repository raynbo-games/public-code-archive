import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import ShopGui from "./ShopGui";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Shop Item Gui")
export default class ShopItemGui extends AirshipBehaviour {
    public itemIcon: RawImage;
    public itemName: TMP_Text;
    public background: GameObject;

    private bin = new Bin();

    @Client()
    public Initialize(shop: ShopGui, itemName: string, icon: Texture2D): void {
        this.itemName.text = itemName;
        this.itemIcon.texture = icon;

        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.background, () => {
            shop.Select(itemName);
        }));
    }

    protected OnDestroy(): void {
        this.bin.Clean();
    }
}