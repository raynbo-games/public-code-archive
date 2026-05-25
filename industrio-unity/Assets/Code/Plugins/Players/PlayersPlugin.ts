import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import Plugin from "Code/PluginManager/Plugin";
import { PluginPriorities } from "../PluginPriorities";
import { Player } from "@Easy/Core/Shared/Player/Player";
import UserPlugin from "./User/UserPlugin";
import { Airship } from "@Easy/Core/Shared/Airship";
import PluginManager from "Code/PluginManager/PluginManager";
import { NetworkSignal } from "@Easy/Core/Shared/Network/NetworkSignal";
import { NetworkFunction } from "@Easy/Core/Shared/Network/NetworkFunction";
import ContainerPlugin from "../Containers/ContainerPlugin";
import { UserPluginContainer } from "./User/UserPluginContainer";
import SectorPlugin from "../Sector/SectorPlugin";
import { Game } from "@Easy/Core/Shared/Game";
import { ConditionalPluginMethod } from "Code/Utility/Decorators";
import { SectorArea } from "../Sector/SectorType";
import GameManager from "Code/GameManager/GameManager";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import SoundPlugin, { SoundType } from "../Sound/SoundPlugin";
import { CharacterAnimations } from "Code/GameManager/AnimationContainer";

export default class PlayersPlugin extends Plugin {
    public readonly priority: number = PluginPriorities.Players;
    public readonly tick: number = 1;
    protected readonly dependencies: Constructor<Plugin>[] = [ContainerPlugin, SectorPlugin, SoundPlugin];

    /**Maps players to users */
    public readonly users = new Map<Player, UserPlugin>();

    public readonly onUserLoaded = new NetworkSignal<[userId: string]>("PlayersPlugin.onUserLoaded");
    public readonly onUserZoneChanged = new NetworkSignal<[ownerId: string]>("PlayersPlugin.onUserZoneChanged");
    public readonly getLoadedUsers = new NetworkFunction<[], [userIds: string[]]>("PlayersPlugin.getLoadedUsers");
    public readonly onUpdateCharacterTool = new NetworkSignal<[userId: string, itemId: number]>("PlayersPlugin.onUpdateCharacterTool");
    public readonly onPlayCharacterAnimationLocal = new NetworkSignal<[animation: CharacterAnimations]>("PlayersPlugin.onPlayCharacterAnimationLocal");
    public readonly onPlayCharacterAnimation = new NetworkSignal<[userId: string, animation: CharacterAnimations]>("PlayersPlugin.onPlayCharacterAnimation");
    public readonly onClientSwitchArea = new NetworkSignal<[area: SectorArea]>("PlayersPlugin.onClientSwitchArea");

    @ConditionalPluginMethod(Game.IsServer())
    protected InitializeServer(): void {
        this.getLoadedUsers.server.SetCallback(() => {
            const ids: string[] = [];
            this.users.forEach((user) => ids.push(user.instanceKey as string ?? "N/A"));
            return ids;
        });
        this.onClientSwitchArea.server.OnClientEvent((player, area) => {
            this.GetUser(player)!.SwitchServerType(this.GetRef(SectorPlugin).container.GetKey("sector"), area);
        });
        this.onPlayCharacterAnimationLocal.server.OnClientEvent((player, animation) => this.onPlayCharacterAnimation.server.FireAllClients(player.userId, animation));
    }

    @ConditionalPluginMethod(Game.IsClient())
    protected InitializeClient(): void {
        const userIds = this.getLoadedUsers.client.FireServer();
        this.onUserLoaded.client.OnServerEvent((userId) => {
            if (this.users.keys().find((player) => player.userId === userId) !== undefined) return;
            this.LoadUserFromServer(userId);
        });

        userIds.forEach((userId) => {
            if (this.users.keys().find((player) => player.userId === userId) !== undefined) return;
            this.LoadUserFromServer(userId);
        });

        this.onUserZoneChanged.client.OnServerEvent((ownerId) => this.GetRef(SectorPlugin).LoadPlayerZoneFromServer(ownerId));

        this.onUpdateCharacterTool.client.OnServerEvent((userId, itemId) => {
            const player = Airship.Players.FindByUserId(userId);
            if (!player) return;
            this.users.get(player)?.UpdateToolAccessory(itemId);
        });

        this.onPlayCharacterAnimation.client.OnServerEvent((userId, animation) => {
            const player = Airship.Players.FindByUserId(userId);
            if (!player) return;
            this.users.get(player)?.PlayAnimation(animation);
        });
    }

    @ConditionalPluginMethod(Game.IsServer())
    protected TickServer(): void {
        const currentPlayers = Airship.Players.GetPlayers();
        const lastPlayers = this.users.keys();

        const leavingPlayers: Player[] = [];
        const joiningPlayers: Player[] = [];
        const staticPlayers: Player[] = [];

        currentPlayers.forEach((player) => {
            if (!lastPlayers.includes(player)) joiningPlayers.push(player);
            else staticPlayers.push(player);
        });

        lastPlayers.forEach((player) => {
            if (!currentPlayers.includes(player)) leavingPlayers.push(player);
            else if (!staticPlayers.includes(player)) staticPlayers.push(player);
        });

        leavingPlayers.forEach((player) => this.RemovePlayer(player));
        joiningPlayers.forEach((player) => this.AddPlayer(player));
    }

    @ConditionalPluginMethod(Game.IsServer())
    private InitializeToolTracking(player: Player): void {
        const user = this.users.get(player)!;
        let activeSlot: number = 0;
        user.bin.Add(user.container.onMapUpdated.Connect((key, mapKey, value) => {
            if (key !== "toolbar") return;
            if (mapKey === "A") {
                if (value === 0) {
                    activeSlot = 0;
                    this.onUpdateCharacterTool.server.FireAllClients(player.userId, 0);
                } else {
                    activeSlot = tonumber(value)!;
                    const itemId = user.container.GetMapKey("toolbar", tostring(activeSlot));
                    if (!itemId || itemId === 0) {
                        this.onUpdateCharacterTool.server.FireAllClients(player.userId, 0);
                    } else {
                        this.onUpdateCharacterTool.server.FireAllClients(player.userId, itemId);
                    }
                }
            } else if (mapKey === tostring(activeSlot)) {
                const itemId = user.container.GetMapKey("toolbar", tostring(value));
                if (!itemId || itemId === 0) {
                    this.onUpdateCharacterTool.server.FireAllClients(player.userId, 0);
                } else {
                    this.onUpdateCharacterTool.server.FireAllClients(player.userId, itemId);
                }
            }
        }));

        //Load initial
        activeSlot = user.container.GetMapKey("toolbar", "A")!;
        if (activeSlot === 0) return;
        const itemId = user.container.GetMapKey("toolbar", tostring(activeSlot));
        if (!itemId || itemId === 0) return;
        this.onUpdateCharacterTool.server.FireAllClients(player.userId, itemId);
    }

    /**Sends the user to another server with the given type */
    @ConditionalPluginMethod(Game.IsClient())
    public SwitchServerTypeFromClient(area: SectorArea): void {
        this.onClientSwitchArea.client.FireServer(area);
    }

    @ConditionalPluginMethod(Game.IsClient())
    public LocalPlayerAnimation(animation: CharacterAnimations): void {
        this.users.get(Game.localPlayer)?.PlayAnimation(animation);
        this.onPlayCharacterAnimationLocal.client.FireServer(animation);
    }

    @ConditionalPluginMethod(Game.IsServer())
    public SendPlayerAnimation(user: UserPlugin, animation: CharacterAnimations, clients?: Player[]): void {
        if (!clients) this.onPlayCharacterAnimation.server.FireAllClients(user.player.userId, animation);
        else this.onPlayCharacterAnimation.server.FireClients(clients, user.player.userId, animation);
    }

    /**
     * Adds a players user and loads there data
     * @param player The player to add
     * @returns The new user plugin for the player
     */
    @ConditionalPluginMethod(Game.IsServer())
    private AddPlayer(player: Player): UserPlugin {
        GameManager.Get().onUpdateLoadStatus.server.FireClient(player, "Loading User", 30);
        const user = PluginManager.Get().CreatePlugin(UserPlugin, player.userId);
        user.PreInitialize(player);
        user.onInitialized.Connect(() => {
            if (user.transferring) return;
            GameManager.Get().onUpdateLoadStatus.server.FireClient(player, "Loading Zone", 80);
            const zone = this.GetRef(SectorPlugin).LoadUserZoneOnServer(user);
            if (!zone) return user.QueueShutdown();
            this.onUserLoaded.server.FireAllClients(player.userId);
            this.InitializeToolTracking(player);
        });
        this.users.set(player, user);
        return user;
    }

    /**
     * Removes a players user and run shutdown functions
     * @param player The player to remove
     * @returns The players user plugin
     */
    @ConditionalPluginMethod(Game.IsServer())
    private RemovePlayer(player: Player): UserPlugin {
        const user = this.users.get(player)!;
        user.QueueShutdown();
        this.users.delete(player);
        return user;
    }

    /**
     * Loads a user from the server using a user id
     * @param userId The user id to load from the server
     * @returns The new user plugin
     */
    @ConditionalPluginMethod(Game.IsClient())
    private LoadUserFromServer(userId: string): UserPlugin | undefined {
        const player = Airship.Players.FindByUserId(userId);
        if (!player) return;
        this.logger.Send(`Loading user ${player.username} from server`);
        const container = this.GetRef(ContainerPlugin).SyncContainerFromServer(UserPluginContainer, userId);
        if (!container) return;
        const user = PluginManager.Get().CreatePlugin(UserPlugin, userId);
        user.PreInitialize(player, container);
        this.users.set(player, user);
        user.onShutdown.Connect(() => this.users.delete(player));
        if (player === Game.localPlayer) user.onInitialized.Connect(() => this.InitializeLocalUser(user));
        return user;
    }

    /**Loads local user */
    @ConditionalPluginMethod(Game.IsClient())
    private InitializeLocalUser(user: UserPlugin): void {
        this.GetRef(SectorPlugin).LoadUserZoneOnClient(user);
    }

    public GetUserActiveZone(player: Player) {
        return this.GetRef(SectorPlugin).GetPlayerLocation(player);
    }

    public GetUser(player: Player): UserPlugin {
        return this.users.get(player)!;
    }

    public WaitForUser(player: Player): UserPlugin {
        let user: UserPlugin | undefined = this.users.get(player);
        while (!user) {
            WaitFrame();
            user = this.users.get(player);
        }
        return user;
    }

    @ConditionalPluginMethod(Game.IsServer())
    public SendUserToLocalZone(player: Player, ownerId: string): boolean {
        const user = this.GetUser(player)!;
        user.drops.forEach((drop) => drop.ForcePickup());
        const zone = this.GetRef(SectorPlugin).zones.get(ownerId);
        if (!zone) return false;
        this.GetRef(SoundPlugin).PlayAudio("Portal", SoundType.Interaction);
        const current = this.GetUserActiveZone(player);
        if (
            current && current[0] === SectorArea.PlayerZones && 
            current[1].container.GetKey("guid") === zone.container.GetKey("guid")
        ) return false;
        GameManager.Get().onStartLoad.server.FireClient(player, `Traveling to ${Airship.Players.FindByUserId(ownerId)?.username ?? "Unknown User"}`, 100, "Changing Zones");
        if (
            current && current[0] === SectorArea.PlayerZones && 
            current[1].container.GetKey("ownerId") === player.userId
        ) {
            current[1].DespawnCharacter(player.userId);
            this.GetRef(SectorPlugin).RemovePlayerZone(player.userId);
        } else if (current) {
            current[1].RemoveVisitor(player.userId);
        }

        this.GetRef(SectorPlugin).UpdateLocation(player, zone);
        zone.AddVisitor(ownerId);
        this.onUserZoneChanged.server.FireClient(player, ownerId);
        zone.onShutdown.Connect(() => this.SendUserToLocalHome(player));
        GameManager.Get().onEndLoad.server.FireClient(player);
        return true;
    }

    @ConditionalPluginMethod(Game.IsServer())
    public SendUserToLocalHome(player: Player): boolean {
        if (this.GetRef(SectorPlugin).zones.get(player.userId) !== undefined) return false;
        const user = this.GetUser(player);
        if (user.container.GetKey("area") !== this.GetRef(SectorPlugin).container.GetKey("area")) user.SendHome();
        if (user.container.GetKey("sector") !== this.GetRef(SectorPlugin).container.GetKey("sector")) user.SendHome();
        const zone = this.GetRef(SectorPlugin).LoadUserZoneOnServer(user);
        if (!zone) {
            user.QueueShutdown();
            return false;
        }
        return true;
    }
}