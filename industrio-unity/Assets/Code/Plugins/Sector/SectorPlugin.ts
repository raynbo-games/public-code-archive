import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import Plugin from "Code/PluginManager/Plugin";
import { PluginPriorities } from "../PluginPriorities";
import { Airship } from "@Easy/Core/Shared/Airship";
import PluginManager from "Code/PluginManager/PluginManager";
import ContainerPlugin from "../Containers/ContainerPlugin";
import { SectorPluginContainer } from "./SectorPluginContainer";
import { SectorArea } from "./SectorType";
import PlayerZonePlugin from "./PlayerZone/PlayerZonePlugin";
import HubZonePlugin from "./HubZone/HubZonePlugin";
import { PlayerZonePluginContainer } from "./PlayerZone/PlayerZonePluginContainer";
import { HubZonePluginContainer } from "./HubZone/HubZonePluginContainer";
import UserPlugin from "../Players/User/UserPlugin";
import ZonePlugin from "./Zone/ZonePlugin";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { NetworkFunction } from "@Easy/Core/Shared/Network/NetworkFunction";
import { ConditionalPluginMethod } from "Code/Utility/Decorators";
import { Game } from "@Easy/Core/Shared/Game";
import { Signal } from "@Easy/Core/Shared/Util/Signal";
import GameManager from "Code/GameManager/GameManager";
import SoundPlugin, { SoundType } from "../Sound/SoundPlugin";
import { NetworkSignal } from "@Easy/Core/Shared/Network/NetworkSignal";
import VoxelZonePlugin from "./VoxelZone/VoxelZonePlugin";
import { BlockEvents, PlacedBlockData, PlacedBlockDataPacket } from "./VoxelZone/Util";
import PlayersPlugin from "../Players/PlayersPlugin";
import { Blocks } from "Code/Data/Build/Blocks";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";

export default class SectorPlugin extends Plugin {
    public readonly priority: number = PluginPriorities.Sector;
    public readonly tick: number = 1;
    protected readonly dependencies: Constructor<Plugin>[] = [ContainerPlugin, SoundPlugin];

    public readonly onLocalZoneUnloaded = new Signal();
    public readonly onLocalZoneLoaded = new Signal();

    private readonly onRespawnPlayer = new NetworkFunction<[], [boolean]>("SectorPlugin.onRespawnPlayer");
    public readonly onBlockEvent = new NetworkSignal<[event: BlockEvents, placedBlock: PlacedBlockDataPacket, userId?: string]>("SectorPlugin.onBlockEvent");

    /**Maps owner ids to zones */
    public readonly zones = new Map<string, PlayerZonePlugin>();
    /**Active zone for each player */
    public readonly playerLocations = new Map<Player, [SectorArea.Hub, HubZonePlugin] | [SectorArea.PlayerZones, PlayerZonePlugin]>();
    /**Only available if the sector type is a hub */
    public hub: HubZonePlugin;

    public players: PlayersPlugin;

    /**Sector container */
    public container: SectorPluginContainer;

    protected Initialize(): void {
        this.players = (PluginManager.Get().GetPluginsOfName("PlayersPlugin")[0] as PlayersPlugin);
    }

    @ConditionalPluginMethod(Game.IsServer())
    protected InitializeServer(): void {
        this.container = this.GetRef(ContainerPlugin).CreateContainer(SectorPluginContainer);
        this.container.ApplyInitialValues();
        this.logger.Send(`Server Has Loaded Sector '${this.container.GetKey("sector")}' In Area '${this.container.GetKey("area")}'`);
        if (this.container.GetKey("area") === SectorArea.Hub) {
            this.hub = PluginManager.Get().CreatePlugin(HubZonePlugin);
            this.hub.PreInitialize(this, this.container.GetKey("area"));
        }
        this.onRespawnPlayer.server.SetCallback((player) => this.RespawnPlayer(player));
        this.GetRef(SoundPlugin).PlayAudioOnLoop("DayAmbient", SoundType.Music);
    }

    @ConditionalPluginMethod(Game.IsClient())
    protected InitializeClient(): void {
        this.container = this.GetRef(ContainerPlugin).SyncContainerFromServer(SectorPluginContainer)!;
        this.onBlockEvent.client.OnServerEvent((event, placedBlock, userId) => {
            const zone = this.GetPlayerLocation(Game.localPlayer);
            if (!zone) return;
            let user: UserPlugin | undefined = undefined;
            if (userId) {
                const player = Airship.Players.FindByUserId(userId);
                if (player) {
                    user = (PluginManager.Get().GetPluginsOfName("PlayersPlugin")[0] as PlayersPlugin).GetUser(player);
                }
            }
            const placedBlockData = new PlacedBlockData(placedBlock.position, Blocks.FromID(placedBlock.blockId)!, placedBlock.rotation, placedBlock.decodedData);
            if (event === "onRemoved") zone[1].ClearVoxelCustomData(placedBlockData, user, false);
            else if (placedBlockData.data !== undefined) zone[1].SetVoxelCustomData(placedBlockData, user, false);
            (zone[1] as unknown as VoxelZonePlugin).FireBlockEvent(event, placedBlockData, user);
        });
    }

    public GetPlayerLocation(player: Player): [SectorArea.Hub, HubZonePlugin] | [SectorArea.PlayerZones, PlayerZonePlugin] | undefined {
        return this.playerLocations.get(player);
    }

    @ConditionalPluginMethod(Game.IsServer())
    private GetPlayerZoneId(max: number): number | undefined {
        let id = 1;
        while (id <= max) {
            const zone = this.zones.values().find((value) => value.container.GetKey("locationId") === id);
            if (!zone) return id;
            id++;
        }
        return;
    }

    @ConditionalPluginMethod(Game.IsServer())
    private AddPlayerZone(ownerId: string, guid?: string): PlayerZonePlugin {
        let zone = this.zones.get(ownerId);
        if (zone) return zone;
        if (!$SERVER) this.logger.Error(`Cannot create player zone on client`);
        if (this.container.GetKey("area") !== SectorArea.PlayerZones) this.logger.Error(`Cannot create player zone in this a ${this.container.GetKey("area")} sector area`);
        zone = PluginManager.Get().CreatePlugin(PlayerZonePlugin, ownerId);
        zone.PreInitialize(this, this.container.GetKey("area"), { ownerId: ownerId, guid: guid, number: this.GetPlayerZoneId(8) ?? 0 });
        this.zones.set(ownerId, zone);
        return zone;
    }

    @ConditionalPluginMethod(Game.IsServer())
    public RemovePlayerZone(ownerId: string): PlayerZonePlugin | undefined {
        const zone = this.zones.get(ownerId)!;
        if (zone.area !== SectorArea.PlayerZones) return;
        if (zone.container.GetKey("ownerId") !== ownerId) return;
        if (!zone) return;
        zone.QueueShutdown();
        this.zones.delete(ownerId);
        return zone;
    }

    @ConditionalPluginMethod(Game.IsClient())
    public LoadPlayerZoneFromServer(ownerId: string): PlayerZonePlugin | undefined {
        this.UnloadLocalPlayerZones();
        let zone = this.zones.get(ownerId);
        if (zone) return zone;
        const player = Airship.Players.FindByUserId(ownerId);
        if (!player) return;
        this.logger.Send(`Loading zone for ${player.username} from server`);
        const container = this.GetRef(ContainerPlugin).SyncContainerFromServer(PlayerZonePluginContainer, ownerId);
        if (!container) return;
        zone = PluginManager.Get().CreatePlugin(PlayerZonePlugin, ownerId);
        zone.PreInitialize(this, this.container.GetKey("area"), { container: container });
        this.zones.set(player.userId, zone);
        zone.onShutdown.Connect(() => {
            this.zones.delete(player.userId);
            this.onLocalZoneUnloaded.Fire();
        });
        while (!zone.isInitialized) WaitFrame();
        this.onLocalZoneLoaded.Fire();
        this.RespawnLocalPlayer();
        return zone;
    }
    
    @ConditionalPluginMethod(Game.IsClient())
    private UnloadLocalPlayerZones(): void {
        this.zones.forEach((zone) => {
            zone.QueueShutdown();
        })
        this.zones.clear();
    }

    @ConditionalPluginMethod(Game.IsClient())
    private LoadHubZoneFromServer(): HubZonePlugin | undefined {
        if (this.hub) return this.hub;
        const container = this.GetRef(ContainerPlugin).SyncContainerFromServer(HubZonePluginContainer);
        if (!container) return;
        this.hub = PluginManager.Get().CreatePlugin(HubZonePlugin);
        this.hub.PreInitialize(this, this.container.GetKey("area"), { container: container });
        return this.hub;
    }

    @ConditionalPluginMethod(Game.IsClient())
    public LoadUserZoneOnClient(user: UserPlugin): void {
        const joining = user.container.GetKey("joining");
        let zone: ZonePlugin | undefined = undefined;
        switch (this.container.GetKey("area")) {
            case SectorArea.Hub:
                zone = this.LoadHubZoneFromServer() as ZonePlugin;
                this.playerLocations.set(user.player, [SectorArea.Hub, zone as HubZonePlugin]);
                break;
            case SectorArea.PlayerZones:
                zone = this.LoadPlayerZoneFromServer(joining !== "" ? joining : user.player.userId) as unknown  as ZonePlugin;
                this.playerLocations.set(user.player, [SectorArea.PlayerZones, zone as unknown as PlayerZonePlugin]);
                (zone as unknown as PlayerZonePlugin).InitializeClientVisuals(user);
                break;
            default:
                this.logger.Error(`Cannot load user zone: Invalid sector area!`);
                return;
        }
        if (!zone) GameManager.Get().loadingScreen?.UpdateStatus("Error Loading Zone: Please Rejoin", 100);
        else GameManager.Get().EndLoad();
    }

    public UpdateLocation(player: Player, zone: PlayerZonePlugin): void {
        this.playerLocations.set(player, [SectorArea.PlayerZones, zone]);
    }

    @ConditionalPluginMethod(Game.IsServer())
    public LoadUserZoneOnServer(user: UserPlugin): ZonePlugin | undefined {
        let zone: ZonePlugin | undefined = undefined;
        let isOwn: boolean = false;
        switch (this.container.GetKey("area")) {
            case SectorArea.Hub:
                zone = this.hub as ZonePlugin;
                this.playerLocations.set(user.player, [SectorArea.Hub, zone as HubZonePlugin]);
                break;
            case SectorArea.PlayerZones:
                const joining = user.container.GetKey("joining");
                if (joining !== "") {
                    zone = this.zones.get(joining) as unknown as ZonePlugin;
                    if (!zone) this.logger.Error(`Cannot load user zone: Joining invalid user id: ${joining}`);
                    this.playerLocations.set(user.player, [SectorArea.PlayerZones, zone as unknown as PlayerZonePlugin]);
                    break;
                }
                const guid = user.container.GetMapKey("zones", this.container.GetKey("sector"));
                zone = this.AddPlayerZone(user.player.userId, guid) as unknown as ZonePlugin;
                if (!guid) zone.onInitialized.Connect(() => user.container.SetMapKey("zones", this.container.GetKey("sector"), (zone as unknown as PlayerZonePlugin).container.GetKey("guid")));
                isOwn = true;
                this.playerLocations.set(user.player, [SectorArea.PlayerZones, zone as unknown as PlayerZonePlugin]);
                break;
            default:
                this.logger.Error(`Cannot load user zone: Invalid sector area!`);
                break;
        }
        if (zone && !isOwn) {
            zone.AddVisitor(user.player.userId);
            const conn = zone.onShutdown.Connect(() => user.SendHome());
            user.onShutdown.Connect(() => { zone.RemoveVisitor(user.player.userId); conn(); });
        }
        if (zone && isOwn) {
            user.onShutdown.Connect(() => {
                this.RemovePlayerZone(user.player.userId);
            });
        }
        if (zone) {
            user.onShutdown.Connect(() => {
                this.playerLocations.delete(user.player);
            });
        }
        return zone;
    }

    @ConditionalPluginMethod(Game.IsClient())
    public RespawnLocalPlayer(): boolean {
        return this.onRespawnPlayer.client.FireServer();
    }

    @ConditionalPluginMethod(Game.IsServer())
    public RespawnPlayer(player: Player): boolean {
        const zone = this.playerLocations.get(player)?.[1];
        if (!zone) return false;
        zone.SpawnCharacter(player);
        return true;
    }
}