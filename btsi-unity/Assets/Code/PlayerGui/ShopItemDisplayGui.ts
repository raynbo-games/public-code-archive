import { Game } from "@Easy/Core/Shared/Game";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import { HealthItems } from "Code/Data/HealthItems";
import ResourceManager from "Code/Data/ResourceManager";
import { WeaponItems } from "Code/Data/WeaponItems";
import PlayerActionManager from "Code/PlayerActionManager/PlayerActionManager";
import PlayerManager from "Code/PlayerManager/PlayerManager";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Shop Item Display Gui")
export default class ShopItemDisplayGui extends AirshipBehaviour {
    public itemName: TMP_Text;
    public icon: RawImage;
    public stats: TMP_Text;
    public buyOrEquipText: TMP_Text;
    public buyOrEquipButton: GameObject;

    public invalidColor: Color;
    public validColor: Color;

    private bin = new Bin();

    @Client()
    public Initialize(itemName: string): void {
        this.itemName.text = itemName;
        const data = PlayerManager.Get().GetPlayerData(Game.localPlayer.userId);
        if (!data) return;
        const weaponItem = WeaponItems.find(i => i.name === itemName);
        this.buyOrEquipButton.GetComponent<Image>()!.color = this.validColor;
        let func: () => void = () => {};
        if (weaponItem) {
            this.icon.texture = ResourceManager.Get().icons.get(itemName)!;
            if (data.equippedWeaponItem === itemName) {
                this.buyOrEquipText.text = "Equipped";
            } else if (data.unlockedWeapons.includes(itemName)) {
                this.buyOrEquipText.text = "Equip";
                func = () => PlayerActionManager.Get().equipItem.client.FireServer("WeaponItem", itemName);
            } else {
                if (
                    weaponItem.gemsCost > data.gems ||
                    weaponItem.resourceCost > data.resources ||
                    weaponItem.levelReq > data.level
                ) {
                    this.buyOrEquipText.text = `Price: ${weaponItem.gemsCost} Gems, ${weaponItem.resourceCost} Resources
Level Requirement: ${weaponItem.levelReq}`;
                    this.buyOrEquipButton.GetComponent<Image>()!.color = this.invalidColor;
                } else {
                    this.buyOrEquipText.text = `Click To Buy...
Price: ${weaponItem.gemsCost} Gems, ${weaponItem.resourceCost} Resources
Level Requirement: ${weaponItem.levelReq}`;
                    func = () => PlayerActionManager.Get().buyItem.client.FireServer("WeaponItem", itemName);
                }
            }
            this.stats.text = `Base Damage: ${weaponItem.damage} HP
Swing Speed: ${weaponItem.swingSpeed} Seconds
Critical Chance: ${weaponItem.criticalChance}%
critical Damage: ${weaponItem.criticalDamage} HP
Resources Per Hit: ${weaponItem.resourcesPerHit}
Stun Time: ${weaponItem.stunTime} Seconds
Range: ${weaponItem.range} Blocks`;
        }
        const healthItem = HealthItems.find(i => i.name === itemName);
        if (healthItem) {
            this.icon.texture = ResourceManager.Get().icons.get(itemName)!;
            if (data.equippedHealthItem === itemName) {
                this.buyOrEquipText.text = "Equipped";
            } else if (data.unlockedHealthItems.includes(itemName)) {
                this.buyOrEquipText.text = "Equip";
                func = () => PlayerActionManager.Get().equipItem.client.FireServer("HealthItem", itemName);
            } else {
                if (
                    healthItem.gemsCost > data.gems ||
                    healthItem.resourceCost > data.resources ||
                    healthItem.levelReq > data.level
                ) {
                    this.buyOrEquipButton.GetComponent<Image>()!.color = this.invalidColor;
                    this.buyOrEquipText.text = `Price: ${healthItem.gemsCost} Gems, ${healthItem.resourceCost} Resources
Level Requirement: ${healthItem.levelReq}`;
                } else {
                    this.buyOrEquipText.text = `Click To Buy...
Price: ${healthItem.gemsCost} Gems, ${healthItem.resourceCost} Resources
Level Requirement: ${healthItem.levelReq}`;
                    func = () => PlayerActionManager.Get().buyItem.client.FireServer("HealthItem", itemName);
                }
            }
            this.stats.text = `Health: ${healthItem.health} HP
Speed: ${healthItem.useSpeed} Seconds
Uses: ${healthItem.usesPerRound} Per Round`;
        }
        
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.buyOrEquipButton, () => {
            func();
            task.wait(0.1);
            this.Shutdown();
            this.Initialize(itemName);
        }));
    }

    public Shutdown(): void {
        this.bin.Clean();
    }
}