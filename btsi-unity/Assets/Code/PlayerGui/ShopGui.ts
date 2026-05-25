import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import { Mouse } from "@Easy/Core/Shared/UserInput";
import ShopItemDisplayGui from "./ShopItemDisplayGui";
import ShopItemGui from "./ShopItemGui";
import { WeaponItems } from "Code/Data/WeaponItems";
import ResourceManager from "Code/Data/ResourceManager";
import { HealthItems } from "Code/Data/HealthItems";
import PlayerGui, { IMenu } from "./PlayerGui";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Shop Gui")
export default class ShopGui extends AirshipBehaviour implements IMenu {
    public closeButton: GameObject;
    public itemPrefab: GameObject;
    public itemContainer: Transform;
    public shopName: TMP_Text;
    public shopItemDisplay: ShopItemDisplayGui;
    public items: GameObject[] = [];
    public selectedItem: string;

    private bin = new Bin();

    @Client()
    public Initialize(name: string, itemNames: string[]): void {
        PlayerGui.Get().Reset();
        if (this.gameObject.activeSelf) return;
        this.shopName.text = name;
        itemNames.forEach((itemName) => {
            const item = Instantiate(this.itemPrefab, this.itemContainer);
            const component = item.GetAirshipComponent<ShopItemGui>()!;
            let icon: Texture2D = undefined!;
            const weaponItem = WeaponItems.find(i => i.name === itemName);
            if (weaponItem) icon = ResourceManager.Get().icons.get(itemName)!;
            const healthItem = HealthItems.find(i => i.name === itemName);
            if (healthItem) icon = ResourceManager.Get().icons.get(itemName)!;
            component.Initialize(this, itemName, icon);
            this.items.push(item);
        });
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.closeButton, () => {
            this.Shutdown();
        }));
        this.bin.Add(Mouse.AddUnlocker());
        this.Select(itemNames[0]);
        this.gameObject.SetActive(true);
    }

    @Client()
    public Select(itemName: string): void {
        if (this.selectedItem === itemName) return;
        this.shopItemDisplay.Shutdown();
        this.shopItemDisplay.Initialize(itemName);
        this.selectedItem = itemName;
    }

    @Client()
    public Shutdown(): void {
        this.bin.Clean();
        this.items.forEach((item) => Destroy(item));
        this.shopItemDisplay.Shutdown();
        this.gameObject.SetActive(false);
    }
}