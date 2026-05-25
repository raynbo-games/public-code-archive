import { Player } from "@Easy/Core/Shared/Player/Player";
import PlayerManager from "./PlayerManager/PlayerManager";
import { WeaponItem } from "./Data/WeaponItems";
import { SetTimeout } from "@Easy/Core/Shared/Util/Timer";
import { ResourceList, ResourceType } from "./Data/ResourceList";
import ResourceManager from "./Data/ResourceManager";
import { PlayerLevels } from "./Data/PlayerLevels";
import GameManager from "./GameManager/GameManager";
import SoundManager, { SoundType } from "../AirshipPackages/@RaynboGames/Core/Code/SoundManager";
import PlayerActions from "./PlayerActionManager/PlayerActions";

@AirshipComponentMenu("Survival Island/Behaviors/Resource Spawner")
export default class ResourceSpawner extends AirshipBehaviour {
    public resourceType: ResourceType;
    private hits: number = 0;
    public model: GameObject | undefined;
    public preview: GameObject;

    public static rng = new Random();

    public static spawners: ResourceSpawner[] = [];

    protected Awake(): void {
        Destroy(this.preview);
        if ($CLIENT) return;
        ResourceSpawner.spawners.push(this);
        GameManager.Get().WaitForLoaded();
        this.Respawn();
    }

    @Server()
    private Respawn(): void { 
        this.hits = 0;
        const resource = Object.Instantiate(
            ResourceManager.Get().resourcePrefabs.get(this.resourceType)!,
            this.gameObject.transform.position,
            Quaternion.Euler(
                this.gameObject.transform.rotation.eulerAngles.x,
                ResourceSpawner.rng.Int(0, 360),
                this.gameObject.transform.rotation.eulerAngles.z
            )
        );
        NetworkServer.Spawn(resource);
        this.model = resource;
    }

    @Server()
    public Hit(player: Player, weapon: WeaponItem): void {
        if (!this.model) return;
        const data = ResourceList.find((r) => r.key === this.resourceType)!;
        this.hits += 1;
        PlayerActions.GetPlayer(player).Fire("HitResource");
        if (this.hits >= data.maxHits) {
            PlayerActions.GetPlayer(player).Fire("BreakResource");
            if (this.model) {
                NetworkServer.Destroy(this.model);
                this.model = undefined;
            }
            SetTimeout(data.respawnTime, () => this.Respawn());
        }
        const level = PlayerManager.Get().GetPlayerDataValue(player.userId, "level");
        const levelData = PlayerLevels.find((l) => l.level === level)!;
        const quantity = math.ceil(weapon.resourcesPerHit * data.resourceMultiplier * levelData.resourceMultiplier);
        PlayerManager.Get().UpdatePlayerDataValue(player.userId, "resources", (value) => value + quantity);
        PlayerManager.Get().UpdatePlayerDataValue(player.userId, "resourcesMined", (value) => value + quantity);
        this.model?.GetComponent<EasyShake>()?.Shake(0.2);
        SoundManager.Get().PlayAudio("Mine", SoundType.Interaction, this.gameObject.transform.position);
    }
}