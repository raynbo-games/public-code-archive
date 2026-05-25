import { Asset } from "@Easy/Core/Shared/Asset";
import { BlockList, foundationBlockPrefabPath } from "./BlockList";
import { HealthItems } from "./HealthItems";
import { WeaponItems } from "./WeaponItems";
import { ResourceList, ResourceType } from "./ResourceList";
import { Bots } from "./BotList";

export enum Animations {
    SwingWeapon = "SwingWeapon",
    EatHealthItem = "EatHealthItem",
}

@AirshipComponentMenu("Survival Island/Singletons/Resource Manager")
export default class ResourceManager extends AirshipSingleton {
    public blockPrefabs = new Map<string, GameObject>();
    public accessoryPrefabs = new Map<string, GameObject>();
    public icons = new Map<string, Texture2D>();
    public resourcePrefabs = new Map<ResourceType, GameObject>();
    public botPrefabs = new Map<string, GameObject>();
    public meteorPrefab = Asset.LoadAsset("Assets/Resources/Meteor.prefab");
    public rubblePrefab = Asset.LoadAsset("Assets/Resources/Rubble.prefab");
    public lightningPrefab = Asset.LoadAsset("Assets/Resources/Lightning.prefab");
    public arrowUIPrefab = Asset.LoadAsset("Assets/Resources/Arrow UI.prefab");

    public animations: AnimationClip[] = [];

    public Initialize(): void {
        this.blockPrefabs.set("foundation", Asset.LoadAsset(foundationBlockPrefabPath));
        BlockList.forEach((block) => {
            const name = block.name.split(" ").join("");
            this.blockPrefabs.set(block.name, Asset.LoadAsset(`Assets/Resources/Blocks/${name}.prefab`));
            this.accessoryPrefabs.set(block.name, Asset.LoadAsset(`Assets/Resources/Blocks/${name}Tool.prefab`));
            this.icons.set(block.name, Asset.LoadAsset(`Assets/Resources/Blocks/${name}Icon.png`));
        });
        WeaponItems.forEach((weapon) => {
            this.accessoryPrefabs.set(weapon.name, Asset.LoadAsset(weapon.prefabPath));
            this.icons.set(weapon.name, Asset.LoadAsset(weapon.iconPath));
        });
        HealthItems.forEach((healthItem) => {
            this.accessoryPrefabs.set(healthItem.name, Asset.LoadAsset(healthItem.prefabPath));
            this.icons.set(healthItem.name, Asset.LoadAsset(healthItem.iconPath));
        });
        ResourceList.forEach((resource) => {
            this.resourcePrefabs.set(resource.key, Asset.LoadAsset(resource.prefabPath));
        });
        Bots.forEach((bot) => {
            this.botPrefabs.set(bot.name, Asset.LoadAsset(bot.prefabPath));
        });
    }
}