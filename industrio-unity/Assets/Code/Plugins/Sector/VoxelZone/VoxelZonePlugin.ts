import ContainerPlugin from "Code/Plugins/Containers/ContainerPlugin";
import ZonePlugin from "../Zone/ZonePlugin";
import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import Plugin from "Code/PluginManager/Plugin";
import SectorPlugin from "../SectorPlugin";
import { ZoneAuthActions } from "../Zone/ZoneAuth";
import { ConditionalPluginMethod } from "Code/Utility/Decorators";
import { Blocks } from "Code/Data/Build/Blocks";
import { Items } from "Code/Data/Build/Items";
import { Game } from "@Easy/Core/Shared/Game";
import { ItemTags } from "Code/Data/Build/ItemTags";
import SoundPlugin, { SoundType } from "Code/Plugins/Sound/SoundPlugin";
import { Block } from "Code/Data/Classes/Block";
import { CheckColliderBlock, CreateGhostBlock, GetBlockPrefabRoot } from "Code/Utility/Blocks";
import UserPlugin from "Code/Plugins/Players/User/UserPlugin";
import { Tools } from "Code/Data/Build/Tools";
import { ToolTypes } from "Code/Data/Build/ToolTypes";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { Mouse } from "@Easy/Core/Shared/UserInput";
import { FlipUtil } from "Code/Utility/FlipUtil";
import GameManager from "Code/GameManager/GameManager";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import { Signal } from "@Easy/Core/Shared/Util/Signal";
import { Item } from "Code/Data/Classes/Item";
import { DropTableUtil } from "Code/Utility/DropTableUtil";
import { DebugValues } from "Code/EditorValues";
import { VoxelZonePluginContainer, VoxelZonePluginContainerData } from "./VoxelZonePluginContainer";
import { ReturnSuccess } from "Code/Utility/Types";
import { BlockEvents, BlockEventListeners, PlacedBlockData, BlockEventListenerFunction, BlockMod } from "./Util";
import { VoxelUtil } from "Code/Utility/VoxelUtil";
import ZoneMap from "Code/Components/ZoneMap";
import { Asset } from "@Easy/Core/Shared/Asset";
import { NetworkUtil } from "@Easy/Core/Shared/Util/NetworkUtil";
import GhostComponent from "Code/Components/GhostComponent";
import { MathUtil } from "@Easy/Core/Shared/Util/MathUtil";
import { CharacterAnimations } from "Code/GameManager/AnimationContainer";

export default abstract class VoxelZonePlugin<D extends VoxelZonePluginContainerData = VoxelZonePluginContainerData, T extends VoxelZonePluginContainer<D> = VoxelZonePluginContainer<D>> extends ZonePlugin<D, T> {
    public readonly tick: number = 0;

    protected dependencies: Constructor<Plugin>[] = [ContainerPlugin, SoundPlugin];
    
    public sector: SectorPlugin = undefined!;
    public component: ZoneMap;

    public onAdded = new Signal<[placedBlock: PlacedBlockData, user?: UserPlugin]>();
    public onRemoved = new Signal<[placedBlock: PlacedBlockData, user?: UserPlugin]>();
    public onUpdated = new Signal<[placedBlock: PlacedBlockData, user?: UserPlugin]>();

    public onTickCrops = new Signal<[dt: number]>();
    private nextCropTick = 0;
    private cropTickDT = 0;
    private readonly cropTickTime = 1;

    private blockListeners = new Map<Vector3, BlockEventListeners>();

    public bin = new Bin();
    public heldItemBin: Bin;
    private ghostBin: Bin;
    private ghost?: GameObject = undefined;

    private nextListenerId: number = 0;

    /**
     * Fires a block event
     * @param event The block event to fire
     * @param placedBlock The block modified (post event)
     * @param user The user tht caused the action (optional)
     */
    public FireBlockEvent(event: BlockEvents, placedBlock: PlacedBlockData, user?: UserPlugin, syncToClient: boolean = true): void {
        this[event].Fire(placedBlock, user);
        placedBlock.block[event].Fire(this as unknown as VoxelZonePlugin, placedBlock, user);
        const listeners = this.blockListeners.get(placedBlock.position);
        if (listeners && listeners[event]) {
            for (const [_, func] of listeners[event]) func(placedBlock, user);
        }
        if ($SERVER && syncToClient) {
            this.sector.onBlockEvent.server.FireClients(this.GetPlayers(), event, placedBlock.GetNet(), user?.player.userId);
        }
    }

    /**
     * Removes events from a block listener
     * @param position The block position that is being listened to
     * @param id The id of the listener
     * @param events The events to remove
     */
    private RemoveListener(position: Vector3, id: number, ...events: (BlockEvents)[]): void {
        const listeners = this.blockListeners.get(position) ?? {} as BlockEventListeners;
        let size = 0;
        events.forEach((mode) => {
            const value = listeners[mode] ?? new Map<number, BlockEventListenerFunction>();
            value.delete(id);
            if (value.size() === 0) {
                listeners[mode] = undefined;
                return;
            }
            listeners[mode] = value;
            size += value.size();
        });
        if (size === 0) this.blockListeners.delete(position);
        else this.blockListeners.set(position, listeners);
    }

    /**
     * Listens to block events
     * @param position The position to listen to
     * @param modes The events to listen to
     * @param func The function to run
     * @returns Disconnect function
     */
    public AddBlockListener(position: Vector3, func: BlockEventListenerFunction, ...events: (BlockEvents)[]): () => void {
        if (events.size() === 0) {
            this.logger.Warn(`Created a listener at ${position} with no events hooked on`);
            return () => {};
        }
        const id = this.nextListenerId++;
        const listeners = this.blockListeners.get(position) ?? {} as BlockEventListeners;
        events.forEach((mode) => {
            const value = listeners[mode] ?? new Map<number, BlockEventListenerFunction>();
            value.set(id, func);
            listeners[mode] = value;
        });
        this.blockListeners.set(position, listeners);
        const conn = () => this.RemoveListener(position, id, ...events);
        this.bin.Add(conn);
        return conn;
    }

    /**Compresses and saves the voxel world */
    @ConditionalPluginMethod(Game.IsServer())
    public SaveToString(): string {
        return buffer.toz85(buffer.compress(this.component.voxelWorld.ToBuffer()));
    }

    /**Loads the voxel world from a compressed string save*/
    @ConditionalPluginMethod(Game.IsServer())
    public LoadSaveFromString(save: string) {
        this.component.voxelWorld.FromBuffer(buffer.decompress(buffer.fromz85(save)));
        this.InitializeLoadedSave();
    }

    /**Loads the voxel world from a save file asset*/
    @ConditionalPluginMethod(Game.IsServer())
    public LoadSaveFromFile(save: WorldSaveFile) {
        this.component.voxelWorld.LoadWorldFromSaveFile(save);
        this.InitializeLoadedSave();
    }

    /**Loads the voxel world from a compressed string save*/
    public InitializeLoadedSave() {
        while (this.component.voxelWorld.loadingStatus !== LoadingStatus.Loaded) WaitFrame();
        const blockCache = new Map<number, Block | 0>();
        VoxelUtil.ExecuteAllVoxels(this.component.voxelWorld, (position, voxelData, customData) => {
            const id = VoxelWorld.GetVoxelDataId(voxelData);
            if (id === 0) return;
            let block = blockCache.get(id);
            if (!block) {
                if (block === 0) return;
                block = this.GetBlockFromVoxelId(id);
                if (!block) return blockCache.set(id, 0);
                blockCache.set(id, block);
            }
            const rotation = VoxelWorld.GetVoxelDataFlippedBits(voxelData);
            this.FireBlockEvent("onAdded", new PlacedBlockData(position, block, rotation, customData), undefined, false);
        });
    }

    @ConditionalPluginMethod(Game.IsServer())
    public override ShutdownServer(): void {
        this.bin.Clean();
        super.ShutdownServer();
    }

    @ConditionalPluginMethod(Game.IsClient())
    protected ShutdownClient(): void {
        this.bin.Clean();
    }

    @ConditionalPluginMethod(Game.IsServer())
    protected InitializeServer(): void {
        const obj = Instantiate(Asset.LoadAsset("Assets/Resources/ZoneMap.prefab"), GameManager.Get().gameObject.transform) as GameObject;
        NetworkServer.Spawn(obj);
        const netId = obj.GetComponent<NetworkIdentity>()?.netId;
        if (!netId) throw "Cannot initialize map on server with no net id";
        this.container.SetKey("netId", netId);
        this.component = obj.GetAirshipComponent<ZoneMap>()!;
    }

    @ConditionalPluginMethod(Game.IsClient())
    public InitializeClient(): void {
        this.container.onDestroy.Connect(() => this.QueueShutdown());
        const netId = this.container.GetKey("netId");
        if (netId === -1) throw "Cannot initialize map on client with no net id";
        const obj = NetworkUtil.GetNetworkIdentity(netId)?.gameObject;
        if (!obj) throw `Map with net id of ${netId} was not found`;
        this.component = obj.GetAirshipComponent<ZoneMap>()!;

        super.InitializeClient();
        this.heldItemBin = this.bin.Extend();
        this.ghostBin = this.bin.Extend();
        this.InitializeLoadedSave();
        this.sector.RespawnLocalPlayer();
    }
   

    @ConditionalPluginMethod(Game.IsClient())
    private UpdateClientHeldItemVisual(user: UserPlugin, item: Item | undefined): void {
        this.heldItemBin.Clean();
        this.RemoveSelectorClient();
        this.RemoveGhostClient();
        if (!item) return;
        let ticking = true;
        this.heldItemBin.Add(() => ticking = false);
        const tool = Tools.FromID(item.id);
        if (tool) {
            if (tool.toolTypes.includes(ToolTypes.BlockBreaker) && this.IsAuthorized(user.player, ZoneAuthActions.Break)) {
                let target: PlacedBlockData | undefined = undefined;
                const tick = () => {
                    const voxelData = this.RaycastBlockClient()?.data;
                    if (!voxelData || Items.FromID(voxelData.block.id)!.tags.includes(ItemTags.Unbreakable) || !voxelData.block.prefab) {
                        if (target === undefined) return;
                        this.RemoveSelectorClient();
                        target = undefined;
                        return;
                    }
                    if (voxelData.position === target?.position) return;
                    this.CreateSelectorClient(voxelData, GameManager.Get().gameObject.transform);
                    target = voxelData;
                };
                this.heldItemBin.Add(Mouse.onMoved.Connect(() => tick()));
                while (ticking) {
                    tick();
                    WaitFrame();
                }
            }
        }
        const block = Blocks.FromID(item.id);
        if (block && block.prefab) {
            if (this.IsAuthorized(user.player, ZoneAuthActions.Build)) {
                this.CreateGhostClient(new PlacedBlockData(new Vector3(0, -1000, 0), block, FlipUtil.GetFlip(user.container.GetKey("blockPlacementRotation"), user.container.GetKey("blockPlacementSide"))));
                this.heldItemBin.Add(user.container.onUpdated.Connect((key) => {
                    if (key !== "blockPlacementRotation" && key !== "blockPlacementSide") return;
                    WaitFrame();
                    this.CreateGhostClient(new PlacedBlockData(new Vector3(0, -1000, 0), block, FlipUtil.GetFlip(user.container.GetKey("blockPlacementRotation"), user.container.GetKey("blockPlacementSide"))));
                }));
                this.heldItemBin.Add(Mouse.onMoved.Connect(() => this.UpdateGhostClient()));
                while (ticking) {
                    this.UpdateGhostClient();
                    WaitFrame();
                }
            }
        }
    }

    @ConditionalPluginMethod(Game.IsClient())
    public UpdateGhostClient(): void {
        if (!this.ghost) return;
        const res = this.RaycastVoxelClient("Outset", true);
        if (!res || !GhostComponent.data?.block.CheckPlacement(this as unknown as VoxelZonePlugin, GhostComponent.data)) {
            this.ghost.transform.position = new Vector3(0, -1000, 0);
            this.ghost.SetActive(false);
        }
        else {
            this.ghost.transform.position = MathUtil.RoundVec(MathUtil.RoundVec(res.position)).add(new Vector3(0.5, 0.5, 0.5));
            this.ghost.SetActive(true);
        }
    }

    @ConditionalPluginMethod(Game.IsClient())
    public CreateGhostClient(data: PlacedBlockData): void {
        this.RemoveGhostClient();
        const res =this.RaycastVoxelClient("Outset", true);
        this.ghost = CreateGhostBlock(data.block.prefab!, GameManager.Get().transform, res ? MathUtil.RoundVec(MathUtil.RoundVec(res.position)) : Vector3.zero, FlipUtil.GetRotationFromFlipBits(data.rotation));
        GhostComponent.model = this.ghost;
        GhostComponent.data = data;
        if (!res) this.ghost.SetActive(false);
        this.ghostBin.Add(Mouse.onMoved.Connect(() => this.UpdateGhostClient()));
        this.ghostBin.Add(() => {
            if (!this.ghost) return;
            Destroy(this.ghost);
            this.ghost = undefined;
            GhostComponent.model = undefined;
        });
        this.UpdateGhostClient();
    }

    @ConditionalPluginMethod(Game.IsClient())
    public RemoveGhostClient(): void {
        this.ghostBin.Clean();
    }

    @ConditionalPluginMethod(Game.IsClient())
    public InitializeClientVisuals(user: UserPlugin): void {
        this.bin.Add(user.ConnectEquippedItemChanged((item) => {
            this.UpdateClientHeldItemVisual(user, item);
        }));
    }

    public CheckForCollisions(placedBlock: PlacedBlockData, ignorePosition?: Vector3): ReturnType<typeof CheckColliderBlock> {
        return CheckColliderBlock(placedBlock, ignorePosition);
    }

    @ConditionalPluginMethod(Game.IsServer())
    public PlayerPlaceBlock(user: UserPlugin, itemId: number, localPos: Vector3, rotation: number): ReturnSuccess {
        if (this.GetPlacedBlock(localPos)) return [false, "Collision with existing block"];
        const placedBlock = this.CreatePlacedBlockData(itemId, localPos, rotation);
        if (!placedBlock) return [false, `No block found for this item`];
        if (!this.CheckForCollisions(placedBlock)) [false, "Collision with existing block"];
        const res = placedBlock.block.CheckPlacement(this as unknown as VoxelZonePlugin, placedBlock);
        if (!res[0]) return [false, res[1] as string];
        if (user && !user.inventory.TryTake(itemId, 1)) return [false, `Low resources`];
        this.SetVoxelPlacedBlock(placedBlock);
        this.GetRef(SoundPlugin).PlayAudio("Place", SoundType.Interaction, localPos, undefined, this.GetPlayers());
        return [true];
    }

    @ConditionalPluginMethod(Game.IsServer())
    public PlayerBreakBlock(user: UserPlugin, blockData: PlacedBlockData) {
        this.ClearVoxel(blockData, user);
        DropTableUtil.Roll(Blocks.FromID(blockData.block.id)!.GetDropTable()).forEach((res) => {
            user.inventory.Give(res.itemId, res.quantity);
        });
        this.GetRef(SoundPlugin).PlayAudio("Break", SoundType.Interaction, blockData.position, undefined, this.GetPlayers());
    }

    @ConditionalPluginMethod(Game.IsServer())
    public PlayerHitBlock(user: UserPlugin, localPos: Vector3, damage: number, force: boolean = false): ReturnSuccess<[blockId: number, isBroken: boolean, health: number, lastHealth: number]> {
        const placedBlock = this.GetPlacedBlock(localPos);
        if (!placedBlock) return [false, "No block found"];
        if (!force && Items.FromID(placedBlock.block.id)!.tags.includes(ItemTags.Unbreakable)) return [false, "Block is unbreakable"];
        const data = this.GetVoxelCustomData(localPos, BlockMod.GetDefaultHealth(placedBlock.block.health));
        const lastHealth = data.Health;
        data.Health -= damage;
        if (data.Health > 0) {
            placedBlock.UpdateData(data);
            this.SetVoxelCustomData(placedBlock, user);
            this.GetRef(SoundPlugin).PlayAudio("Mine", SoundType.Interaction, localPos, undefined, this.GetPlayers());
            return [true, [placedBlock.block.id, false, data.Health!, lastHealth]];
        }
        this.PlayerBreakBlock(user, placedBlock);
        return [true, [placedBlock.block.id, true, 0, lastHealth]];
    }

    @ConditionalPluginMethod(Game.IsServer())
    public SetVoxel(itemId: number, position: Vector3, rotation: number, user?: UserPlugin, fire: boolean = true): PlacedBlockData {
        const block = Blocks.FromID(itemId)!;
        const placedBlock = new PlacedBlockData(position, block, rotation, new BinaryBlob(block.defaultData));
        this.SetVoxelPlacedBlock(placedBlock, user, fire);
        return placedBlock;
    }

    @ConditionalPluginMethod(Game.IsServer())
    public SetVoxelPlacedBlock(blockData: PlacedBlockData, user?: UserPlugin, fire: boolean = true) {
        const voxelFlipData = FlipUtil.GetVoxelWithFlip(blockData.block.voxel, blockData.rotation ?? 0);
        const voxelData = VoxelWorld.GetVoxelDataWithFlippedBits(this.GetBlockId(voxelFlipData.voxel), voxelFlipData.flip ?? 0);
        this.component.voxelWorld.WriteVoxelAt(blockData.position, voxelData);
        if (blockData.data) this.SetVoxelCustomData(blockData, user, false);
        if (fire) this.FireBlockEvent("onAdded", blockData, user);
    }

    @ConditionalPluginMethod(Game.IsServer())
    public ClearVoxel(blockData: PlacedBlockData, user?: UserPlugin, fire: boolean = true) {
        this.ClearVoxelCustomData(blockData, user, false);
        this.component.voxelWorld.WriteVoxelAt(blockData.position, 0);
        if (fire) this.FireBlockEvent("onRemoved", blockData, user);
    }

    public SetVoxelCustomData(blockData: PlacedBlockData, user?: UserPlugin, fire: boolean = true) {
        if (!blockData.data) return this.ClearVoxelCustomData(blockData, user);
        this.component.voxelWorld.WriteVoxelCustomDataAt(blockData.position, blockData.data, false);
        if (fire) this.FireBlockEvent("onUpdated", blockData, user);
    }

    public ClearVoxelCustomData(blockData: PlacedBlockData, user?: UserPlugin, fire: boolean = true) {
        this.component.voxelWorld.RemoveVoxelCustomDataAt(blockData.position);
        if (fire) this.FireBlockEvent("onUpdated", blockData, user);
    }

    public GetVoxelCustomData<T extends object, P extends Partial<T>>(localPos: Vector3, defaultData?: P): P {
        let decodedData = this.component.voxelWorld.GetVoxelCustomDataAt(localPos)?.Decode() as P;
        if (!decodedData) decodedData = {} as P;
        if (defaultData) decodedData = {
            ...defaultData,
            ...decodedData,
        };
        return decodedData as P;
    }

    public GetBlockFromVoxelId(id: number) {
        if (id === 0) return;
        let voxel = this.component.voxelWorld.voxelBlocks.GetStringIdFromBlockId(id).split(":")[1];
        voxel = voxel.gsub(".Side", "")[0];
        return Blocks.GetFromVoxel(voxel);
    }

    public GetVoxelRotationAndBlock(voxelData: number) {
        if (voxelData === 0) return;
        const voxelId = VoxelWorld.GetVoxelDataId(voxelData);
        const flip = VoxelWorld.GetVoxelDataFlippedBits(voxelData);
        const voxel = this.component.voxelWorld.voxelBlocks.GetStringIdFromBlockId(voxelId).split(":")[1];
        return {
            block: this.GetBlockFromVoxelId(voxelId)!,
            rotation: FlipUtil.GetFlipFromRotationAndVoxel(voxel, flip),
        }
    }

    public GetVoxelBlock(localPos: Vector3) {
        const voxelId = this.component.voxelWorld.GetVoxelIdAt(localPos);
        if (voxelId === 0) return;
        return this.GetBlockFromVoxelId(voxelId);
    }

    public GetPlacedBlock(localPos: Vector3): PlacedBlockData | undefined {
        const voxelData = this.component.voxelWorld.GetVoxelAt(localPos);
        if (voxelData === 0) return;
        const { block, rotation } = this.GetVoxelRotationAndBlock(voxelData)!;
        return new PlacedBlockData(localPos, block, rotation, this.GetVoxelCustomData(localPos));
    }

    public GetDisplayVoxel(localPos: Vector3): Block | undefined {
        const id = this.component.displayVoxelWorld.GetVoxelIdAt(localPos);
        if (id === 0) return;
        return this.GetBlockFromVoxelId(id);
    }

    public SetDisplayVoxel(block: Block, localPos: Vector3, rotation: number): undefined {
        const voxelFlipData = FlipUtil.GetVoxelWithFlip(block.voxel, rotation);
        const voxelData = VoxelWorld.GetVoxelDataWithFlippedBits(this.GetBlockId(voxelFlipData.voxel), voxelFlipData.flip ?? 0);
        this.component.displayVoxelWorld.WriteVoxelAt(localPos, voxelData);
    }

    public ClearDisplayVoxel(localPos: Vector3): undefined {
        this.component.displayVoxelWorld.WriteVoxelAt(localPos, 0);
    }

    public CreatePlacedBlockData(itemId: number, localPos: Vector3, rotation: number) {
        const block = Blocks.FromID(itemId);
        if (!block) return;
        return new PlacedBlockData(localPos, block, rotation);
    }

    public GetBlockId(name: string): number {
        return this.component.voxelWorld.voxelBlocks.GetBlockIdFromStringId(`${this.container.GetKey("dataPack")}:${name}`);
    }

    public override GetSpawn(): Vector3 {
        let c = 0;
        let y = 0;
        while (c < 3) {
            if (!this.GetVoxelBlock(new Vector3(0, y, 0))) c++;
            y++;
        }
        return new Vector3(0.5, y - 2, 0.5);
    }

    @ConditionalPluginMethod(Game.IsClient())
    public RaycastBlockClient(excludeNonSolid: boolean = false): { data: PlacedBlockData, normal: Vector3 } | undefined {
        const res = this.RaycastVoxelClient("Inset", excludeNonSolid);
        if (!res) return;
        const data = this.GetPlacedBlock(res.position);
        if (data) return { data: data, normal: res.normal };
        const colliders = Physics.OverlapBox(res.position.add(new Vector3(0.5, 0.5, 0.5)), new Vector3(0.5, 0.5, 0.5));
        for (let i = 0; i < colliders.size(); i++) {
            const prefab = GetBlockPrefabRoot(colliders[i].gameObject);
            if (!prefab) continue;
            const data = this.GetPlacedBlock(prefab.transform.position.sub(new Vector3(0.5, 0.5, 0.5)));
            if (data) {
                return { data: data, normal: res.normal };
            }
        }
    }

    public TickCrops(dt: number): void {
        this.cropTickDT += dt;
        this.nextCropTick -= dt;
        if (this.nextCropTick > 0) return; 
        this.onTickCrops.Fire(this.cropTickDT * DebugValues.Sector.CropGrowthSpeedMultiplier);
        this.cropTickDT = 0;
        this.nextCropTick = this.cropTickTime;
    }

    public Tick(dt: number): void {
        this.TickCrops(dt);
        super.Tick(dt);
    }
}