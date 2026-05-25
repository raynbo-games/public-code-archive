import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import Plugin from "Code/PluginManager/Plugin";
import { PluginPriorities } from "../PluginPriorities";
import { NetworkSignal } from "@Easy/Core/Shared/Network/NetworkSignal";
import Container from "./Container";
import { NetworkFunction } from "@Easy/Core/Shared/Network/NetworkFunction";
import { Airship } from "@Easy/Core/Shared/Airship";
import { SpecialValueType, Sync } from "./Enums";
import { ContainerKeyData, MapKey, MapValue, SyncFunc } from "./Types";
import { ConditionalPluginMethod } from "Code/Utility/Decorators";
import { Game } from "@Easy/Core/Shared/Game";

export default class ContainerPlugin extends Plugin {
    public readonly priority: number = PluginPriorities.Container;
    public readonly tick: number = 1;
    protected readonly dependencies: Constructor<Plugin>[] = [];

    /**Sends updates across the network */
    private readonly onRemoteUpdate = new NetworkSignal<[id: number, key: string, value: unknown]>("ContainerPlugin.onRemoteUpdate");
    private readonly onRemoteMapUpdate = new NetworkSignal<[id: number, key: string, mapKey: unknown, mapValue: unknown]>("ContainerPlugin.onRemoteMapUpdate");
    private readonly getContainerFromServer = new NetworkFunction<[name: string, instanceKey: string | undefined, competed: boolean], [id: number | void]>("ContainerPlugin.getContainerFromServer");
    private readonly onDestroyContainer = new NetworkSignal<[id: number]>("ContainerPlugin.onDestroyContainer");

    /**All active containers */
    private readonly containers = new Map<number, Container>();

    /**Next unique container id */
    private nextId: number = 1;

    @ConditionalPluginMethod(Game.IsServer())
    protected InitializeServer(): void {
        //Links updates from the client
        this.onRemoteUpdate.server.OnClientEvent((client, id, key, value) => {
            const con = this.containers.get(-id);
            if (!con) return;
            if (!con.clients.includes(client)) return;
            if (!this.CanSync("Client", con.name, key)) return;
            con.SetKey(key as keyof Container["defaultData"], value as string);
        });

        //Links map updates from the client
        this.onRemoteMapUpdate.server.OnClientEvent((client, id, key, mapKey, value) => {
            const con = this.containers.get(-id);
            if (!con) return;
            if (!con.clients.includes(client)) return;
            if (!this.CanSync("Client", con.name, key)) return;
            con.SetMapKey(key as keyof Container["defaultData"], mapKey, value);
        });
        
        //Lets clients link to the container
        this.getContainerFromServer.server.SetCallback((player, name, key, completed) => {
            const validContainers = this.containers.values().filter((container) => container.id >= 0 && container.name === name && container.instanceKey === key).sort((a, b) => a.id < b.id);
            if (validContainers.isEmpty()) return;
            if (completed) {
                validContainers[0].AddClient(player);
                return;
            }
            return validContainers[0].id;
        });

        Airship.Players.onPlayerDisconnected.Connect((player) => {
            this.containers.values().forEach((container) => container.RemoveClient(player));
        })
    }
    
    @ConditionalPluginMethod(Game.IsClient())
    protected InitializeClient(): void {
        //Links updates from the server
        this.onRemoteUpdate.client.OnServerEvent((id, key, value) => {
            const con = this.containers.get(-id);
            if (!con) return;
            if (!this.CanSync("Server", con.name, key)) return;
            con.SetKey(key as keyof Container["defaultData"], value);
        });

        //Links map updates from the server
        this.onRemoteMapUpdate.client.OnServerEvent((id, key, mapKey, value) => {
            const con = this.containers.get(-id);
            if (!con) return;
            if (!this.CanSync("Server", con.name, key)) return;
            con.SetMapKey(key as keyof Container["defaultData"], mapKey, value);
        });

        //Destroys containers when there destroyed on the server
        this.onDestroyContainer.client.OnServerEvent((id) => {
            const container = this.containers.get(-id);
            if (!container) return;
            this.DestroyContainer(container);
        });
    }

    /**
     * Creates a container thats linked to the server
     * @param cons The constructor of the container
     * @param name The name of the container
     * @returns The linked container
     */
    @ConditionalPluginMethod(Game.IsClient())
    public SyncContainerFromServer<T extends Container>(cons: Constructor<T>, key?: string): T | void {
        if (!$CLIENT) this.logger.Error(`Cannot sync container from server on the sever`);
        const id = this.getContainerFromServer.client.FireServer(tostring(cons), key, false);
        if (!id) return this.logger.Error(`Could not sync container ${tostring(cons)}:${key} from server as it does not exist`);
        if (this.containers.has(-id)) return this.logger.Error(`Could not sync container ${tostring(cons)}:${key} with id ${-id} from server as it already exists on the client`);
        const con = new cons();
        con.Initialize(this, cons, -id);
        this.logger.Send(`Created container: ${con.name}:${con.id}`);
        this.containers.set(con.id, con);
        this.getContainerFromServer.client.FireServer(tostring(cons), key, true);
        return con;
    }

    /**
     * Creates a new container and registers it
     * @param cons The container constructor
     * @param remoteId The remote id to link this to
     * @returns The new container
     */
    public CreateContainer<T extends Container>(cons: Constructor<T>, optional?: {remoteId?: number, instanceKey?: string}): T {
        const con = new cons();
        con.Initialize(this, cons, optional?.remoteId !== undefined ? -optional?.remoteId : this.nextId++, optional?.instanceKey);
        this.containers.set(con.id, con);
        this.logger.Send(`Created container: ${con.name}:${con.id}`);
        return con;
    }
    
    /**
     * Destroys a container and removes all connections
     * @param container The container to destroy
     */
    public DestroyContainer<T extends Container>(container: T): void {
        container.Destroy();
        this.containers.delete(container.id);
        if ($SERVER) this.onDestroyContainer.server.FireAllClients(container.id);
    }

    /**Checks the maps list to see if the key is synced */
    public CheckMapList(map: Map<string, string[]>, name: string, key: string): boolean {
        const keys = map.get(name);
        if (!keys) return false;
        return keys.includes(key);
    }

    /**Sees if the key can accept a sync from the other side */
    private CanSync(from: "Server" | "Client", name: string, key: string): boolean {
        const keyData = this.GetKeyData(name, key);
        if (!keyData) return false;
        if ($SERVER && from === "Client") { //Syncing from the the client
            if (keyData.sync !== Sync.ToServer) return false;
            return true;
        }
        if ($CLIENT && from === "Server") { //Syncing from the server
            if (keyData.sync !== Sync.ToClient) return false;
            return true;
        }
        return false;
    }

    /**
     * Checks to see if a containers key is in a group
     * @param name The affected container name
     * @param key The key of the container to check
     * @param group The group to check
     */
    public IsKeyInGroup(name: string, key: string, group: string): boolean {
        return this.GetKeyData(name, key)?.groups?.includes(group) ?? false;
    }

    /**
     * Gets the function to sync a key if it has one
     * @param container The container being used
     * @param key The key of the containers data to get a sync function for 
     * @returns the sync function if it has one
     */
    public GetSyncFunc<T extends Container, K extends keyof T["defaultData"]>(container: T, key: K): SyncFunc<T["defaultData"][K]> | undefined {
        const keyData = this.GetKeyData(container.name, key as string);
        if (!keyData) return;
        if ($SERVER) { //Syncing to the the client
            if (keyData.sync !== Sync.ToClient) return;
            switch (keyData.specialValueType) {
                case SpecialValueType.Map:
                    return ((mapKey: MapKey<T["defaultData"][K]>, value: MapValue<T["defaultData"][K]>) => this.onRemoteMapUpdate.server.FireClients(container.clients, container.id, tostring(key), mapKey, value)) as SyncFunc<T["defaultData"][K]>;
                default:
                    return ((value: T["defaultData"][K]) => this.onRemoteUpdate.server.FireClients(container.clients, container.id, tostring(key), value)) as SyncFunc<T["defaultData"][K]>;
            }
        } else { //Syncing to the server
            if (keyData.sync !== Sync.ToServer) return;
            switch (keyData.specialValueType) {
                case SpecialValueType.Map:
                    return ((mapKey: MapKey<T["defaultData"][K]>, value: MapValue<T["defaultData"][K]>) => this.onRemoteMapUpdate.client.FireServer(container.id, tostring(key), mapKey, value)) as SyncFunc<T["defaultData"][K]>;
                default:
                    return ((value: T["defaultData"][K]) => this.onRemoteUpdate.client.FireServer(container.id, tostring(key), value)) as SyncFunc<T["defaultData"][K]>;
            }
        }
    }

    /**
     * Gets data for a containers key
     * @param container The container to get key data for
     * @param key The key to get data for
     * @returns The key data if it exists
     */
    public GetKeyData(containerName: string, key: string): ContainerKeyData | undefined {
        const containerData = ContainerPlugin.containerData.get(containerName);
        if (!containerData) return;
        return containerData.get(key as string);
    }

    //#region Static

    /**Sync data for containers
     * 
     * Map< ContainerName, Map< KeyName, data > >
    */
    private static readonly containerData = new Map<string, Map<string, ContainerKeyData>>();

    /**
     * Adds a key to a containers sync data
     * @param containerName The affected container name
     * @param key The key of the container to add
     * @param data The data for this key
     */
    public static AddKeyData(containerName: string, key: string, data: ContainerKeyData): void {
        const containerData = this.containerData.get(containerName) ?? new Map<string, ContainerKeyData>();
        containerData.set(key, data);
        this.containerData.set(containerName, containerData);
    }

    //#endregion
}