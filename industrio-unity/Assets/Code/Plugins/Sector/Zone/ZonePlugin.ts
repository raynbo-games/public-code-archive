import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import Plugin from "Code/PluginManager/Plugin";
import { PluginPriorities } from "../../PluginPriorities";
import ContainerPlugin from "Code/Plugins/Containers/ContainerPlugin";
import { ZonePluginContainer, ZonePluginContainerData } from "./ZonePluginContainer";
import { SectorArea } from "../SectorType";
import GameManager from "Code/GameManager/GameManager";
import { Player } from "@Easy/Core/Shared/Player/Player";
import SectorPlugin from "../SectorPlugin";
import Character from "@Easy/Core/Shared/Character/Character";
import { Airship } from "@Easy/Core/Shared/Airship";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CreateBlockSelector } from "Code/Utility/Blocks";
import { LayerUtil } from "@Easy/Core/Shared/Util/LayerUtil";
import { GameLayer, Layer } from "@Easy/Core/Shared/Util/Layer";
import { MathUtil } from "@Easy/Core/Shared/Util/MathUtil";
import { PlacedBlockData } from "../VoxelZone/Util";
import { ChangeAuth, CheckAuth, ZoneAuthActions } from "./ZoneAuth";
import { MapKey, MapValue } from "Code/Plugins/Containers/Types";
import { ConditionalPluginMethod } from "Code/Utility/Decorators";
import { Game } from "@Easy/Core/Shared/Game";
import SoundPlugin, { SoundType } from "Code/Plugins/Sound/SoundPlugin";

export default abstract class ZonePlugin<D extends ZonePluginContainerData = ZonePluginContainerData, T extends ZonePluginContainer<D> = ZonePluginContainer<D>> extends Plugin {
    public readonly priority: number = PluginPriorities.Zone;
    protected readonly dependencies: Constructor<Plugin>[] = [ContainerPlugin, SoundPlugin];

    private selectorBin: Bin = new Bin();
    private selector?: GameObject = undefined;

    private readonly actionQueue: (() => void)[] = [];

    public bounds: number = 80;
    public boundsOffsetY: number = 60;

    /**Zone container */
    public container: T;
    /**User sector this zone is in */
    public sector: SectorPlugin;
    /**User sector this zone is in */
    public area: SectorArea;

    public chars: Character[] = [];

    public performingActions = false;

    protected Tick(dt: number): void {
        if (this.performingActions === true) return;
        this.performingActions = true;
        task.spawn(() => {
            while (this.actionQueue.size() > 0) this.actionQueue.shift()!();
            this.performingActions = false;
        });
    }

    public AddAction(func: () => void): void {
        this.actionQueue.insert(0, () => func());
    }

    /**Sets the owner of this zone before it initializes */
    public PreInitialize(sector: SectorPlugin, area: SectorArea, ...args: unknown[]): void {
        this.sector = sector;
        this.area = area;
    }

    @ConditionalPluginMethod(Game.IsServer())
    public AddVisitor(userId: string): void {
        this.container.UpdateKey("visitors", (value) => { value.push(userId); return value; });
        this.SpawnCharacter(Airship.Players.FindByUserId(userId)!);
        
    }

    @ConditionalPluginMethod(Game.IsServer())
    public RemoveVisitor(userId: string): void {
        this.container.UpdateKey("visitors", (value) => { value.remove(value.indexOf(userId)); return value; });
        this.DespawnCharacter(userId);
    }

    @ConditionalPluginMethod(Game.IsServer())
    public ShutdownServer(): void {
        this.GetRef(ContainerPlugin).DestroyContainer(this.container);
    }

    @ConditionalPluginMethod(Game.IsClient())
    public InitializeClient(): void {
        this.container.onDestroy.Connect(() => this.QueueShutdown());
    }

    public GetSpawn(): Vector3 {
        return new Vector3(0.5, 2, 0.5);
    }

    public GetPlayers(): Player[] {
        return this.container.GetKey("visitors").map((id) => Airship.Players.FindByUserId(id)!);
    }

    @ConditionalPluginMethod(Game.IsServer())
    public SpawnCharacter(player: Player): void {
        if (player.character) {
            this.chars = this.chars.filter((char) => char.player !== player);
            player.character.Despawn();
        }
        const char = player.SpawnCharacter(this.GetSpawn());
        this.chars.push(char);
        char.onDeath.Connect(() => {
            this.GetRef(SoundPlugin).PlayAudio("Oof", SoundType.Entity, char.movement.GetPosition(), undefined, this.GetPlayers());
            this.SpawnCharacter(player);
        });
    }

    @ConditionalPluginMethod(Game.IsServer())
    public DespawnCharacter(userId: string): void {
        const player = Airship.Players.FindByUserId(userId);
        if (!player) return;
        const char = Airship.Characters.FindByPlayer(player);
        this.chars = this.chars.filter((char) => char !== char);
        char?.onDeath.Destroy();
        char?.Despawn();
    }

    @ConditionalPluginMethod(Game.IsServer())
    protected TickServer(dt: number): void {
        this.chars.forEach((char) => {
            if (char.IsDestroyed()) this.chars.remove(this.chars.indexOf(char));
            const offset = char.movement.GetPosition();
            if (math.abs(offset.x) > this.bounds) return this.SpawnCharacter(char.player!);
            if (offset.y > this.bounds + this.boundsOffsetY) return this.SpawnCharacter(char.player!);
            if (offset.y < -(this.bounds - this.boundsOffsetY)) return this.SpawnCharacter(char.player!);
            if (math.abs(offset.z) > this.bounds) return this.SpawnCharacter(char.player!);
        });
    }

    @ConditionalPluginMethod(Game.IsClient())
    public CreateSelectorClient(target: PlacedBlockData, parent: Transform): void {
        this.RemoveSelectorClient();
        this.selectorBin.Add(() => {
            if (!this.selector) return;
            Destroy(this.selector);
            this.selector = undefined;
        });
        this.selector = CreateBlockSelector(target, parent, "Target");
    }

    @ConditionalPluginMethod(Game.IsClient())
    public RemoveSelectorClient(): void {
        this.selectorBin.Clean();
    }

    @ConditionalPluginMethod(Game.IsClient())
    public RaycastClient(excludeNonSolid: boolean = false) {
        let position: Vector3 | undefined = undefined;
        if (Airship.Settings.GetToggle("Lock Target To Crosshair")) {
            const canvas = GameManager.Get().gameObject.GetComponentInChildren<Canvas>()?.gameObject.GetComponent<RectTransform>();
            if (canvas) position = canvas.position;
        }
        if(!position && Input.touchCount > 0) {
            position = new Vector3(Input.GetTouch(0).position.x, Input.GetTouch(0).position.y, 0);
        }
        if (!position) {
            position = Input.mousePosition;
        }
        const ray = Airship.Camera.cameraSystem!.GetActiveCamera().ScreenPointToRay(position);
        const mask = LayerMask.InvertMask(LayerUtil.GetLayerMask(excludeNonSolid ? [
            GameLayer.GAMELAYER_10, //Ghost layer
            GameLayer.GAMELAYER_11, //Non support layer
            Layer.CHARACTER,
        ] : [
            GameLayer.GAMELAYER_10, //Ghost layer
            Layer.CHARACTER,
        ]));
        return Physics.Raycast(ray.origin, ray.direction, 12, mask, QueryTriggerInteraction.Ignore);
    }

    @ConditionalPluginMethod(Game.IsClient())
    public RaycastVoxelClient(mode: "Inset" | "Outset", excludeNonSolid: boolean = false): { position: Vector3, normal: Vector3 } | undefined {
        const res = this.RaycastClient(excludeNonSolid);
        if (!res[0]) return;
        return mode === "Outset" ? { position: MathUtil.RoundVec(MathUtil.RoundVec(res[1].sub(new Vector3(0.5, 0.5, 0.5)).add(res[2].mul(0.8)))), normal: res[2] } : mode === "Inset" ? { position: MathUtil.RoundVec(MathUtil.RoundVec(res[1].sub(new Vector3(0.5, 0.5, 0.5)).sub(res[2].mul(0.1)))), normal: res[2] } : undefined;
    }

    public GetOwnerPlayer(): Player | undefined {
        return Airship.Players.FindByUserId(this.container.GetKey("ownerId"));
    }

    @ConditionalPluginMethod(Game.IsServer())
    public SetUserAuth(player: Player, action: ZoneAuthActions, value: boolean): void {
        const oldAuth = this.container.GetMapKey("auth", player.userId as MapKey<D["auth"]>);
        const auth = ChangeAuth(SectorArea.PlayerZones, oldAuth, action, value);
        this.container.SetMapKey("auth", player.userId as MapKey<D["auth"]>, auth as MapValue<D["auth"]>);
    }

    public IsAuthorized(player: Player, action: ZoneAuthActions): boolean {
        const auth = this.container.GetMapKey("auth", player.userId as MapKey<D["auth"]>);
        return CheckAuth(SectorArea.PlayerZones, auth, action);
    }
}