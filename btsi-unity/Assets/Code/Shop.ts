import ProximityPrompt from "@Easy/Core/Shared/Input/ProximityPrompts/ProximityPrompt";
import { HealthItemShopItems, ShopType, WeaponShopItems } from "./Data/ShopLists";
import PlayerGui from "./PlayerGui/PlayerGui";

@AirshipComponentMenu("Survival Island/Behaviors/Shop")
export default class Shop extends AirshipBehaviour {
    public shopType: ShopType;
    public prompt: ProximityPrompt;
    
    @Client()
    public Activate(): void {
        PlayerGui.Get().shopGui.Initialize(this.shopType, this.shopType === ShopType.HealthItem ? HealthItemShopItems : WeaponShopItems);
    }
	override Start(): void {
        if ($SERVER) return;
		this.prompt.onActivated.Connect(() => {
			this.Activate();
		});
	}
}