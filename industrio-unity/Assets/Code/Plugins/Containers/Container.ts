import ObjectUtils from "@Easy/Core/Shared/Util/ObjectUtils";
import { Signal } from "@Easy/Core/Shared/Util/Signal";
import ContainerPlugin from "./ContainerPlugin";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { ContainerData, ContainerMapPair, ContainerPair, CoreSyncFunc, MapKey, MapSyncFunc, MapValue, SyncFunc } from "./Types";
import { SpecialValueType } from "./Enums";

/**Holds data that can be saved loaded and synced across client-server */
export default abstract class Container<T extends ContainerData = any> {
    /**Unique id for this container */
    public id: number;
    /**Fires on property update. */
    public readonly onUpdated = new Signal<ContainerPair<T, keyof T>>();
    /**Fires on property update. */
    public readonly onMapUpdated = new Signal<ContainerMapPair<T, keyof T>>();
    /**The data of this container */
    private data: T;
    /**The default data of this container */
    public readonly abstract defaultData: T;
    /**Plugin reference */
    public plugin: ContainerPlugin;
    /**Client list of players to receive updates (SERVER ONLY) */
    public readonly clients: Player[] = [];
    /**Stored sync functions for keys */
    public readonly syncFunctions = new Map<keyof T, SyncFunc<T[keyof T]> | "N/A">();
    /**the container type for this instance*/
    public type: Constructor<Container>;
    /**Instance key if this container has multiple instances */
    public instanceKey?: string;
    /**Fires when this container is destroyed */
    public onDestroy = new Signal();

    /**
     * Initializes this container
     * @param id The unique id for this container
     * @param defaults The synced initial data (if synced)
     */
    public Initialize(plugin: ContainerPlugin, pluginType: Constructor<Container>, id: number, instanceKey?: string): void {
        this.plugin = plugin;
        this.type = pluginType;
        this.name = tostring(this.type);
        this.id = id;
        this.instanceKey = instanceKey;
        this.data = ObjectUtils.deepCopy(this.defaultData);
    }

    /**
     * Gets a key sync function
     * @param key The key of this data to get a sync function for
     * @returns The sync function if it has one
     */
    private GetSyncFunc<K extends keyof T>(key: K): SyncFunc<T[K]> | undefined {
        const func = this.syncFunctions.get(key);
        if (func && func !== "N/A") return func as SyncFunc<T[K]>;
        if (func === "N/A") return;
        const func2 = this.plugin.GetSyncFunc(this, key);
        this.syncFunctions.set(key, func2 ? func2 as SyncFunc<T[K]> : "N/A");
        return func2 as SyncFunc<T[K]>;
    }

    /**
     * Fires events for data updates
     * @param key The updated key
     * @param value The new value
     * @param oldValue The old value
     */
    private OnUpdated<K extends keyof T>(key: K, value: T[K], oldValue: T[K]): void {
        try {
            if (this.plugin.GetKeyData(tostring(this.type)!, key as string)?.specialValueType === SpecialValueType.Map) {
                const map = value as Map<unknown, unknown>;
                const oldMap = oldValue as Map<unknown, unknown>;
                map.forEach((mapValue, mapKey) => this.OnMapUpdated(key, mapKey as MapKey<T[K]>, mapValue as MapValue<T[K]> | undefined, oldMap.get(mapKey) as MapValue<T[K]> | undefined));
            }
            (this.GetSyncFunc(key) as CoreSyncFunc<T[K]> | undefined)?.(value);
            this.onUpdated.Fire(key, value, oldValue);
        } catch (e) {
            this.plugin.logger.Error(`Container ${this.name}:${this.id} has errored during update: ${e}`, false);
        }
    }

    /**
     * Fires events for map data updates
     * @param key The updated key
     * @param mapKey The map key that was updated
     * @param value The new value
     * @param oldValue The old value
     */
    private OnMapUpdated<K extends keyof T>(key: K, mapKey: MapKey<T[K]>, value: MapValue<T[K]> | undefined, oldValue: MapValue<T[K]> | undefined): void {
        try {
            (this.GetSyncFunc(key) as MapSyncFunc<T[K]> | undefined)?.(mapKey, value);
            this.onMapUpdated.Fire(key, mapKey, value, oldValue);
        } catch (e) {
            this.plugin.logger.Error(`Container ${this.name}:${this.id} has errored during update: ${e}`, false);
        }
    }

    /**
     * Sets a keys value
     * @param key The key to set
     * @param value The value to set it too
     * @returns The keys new value
     */
    public SetKey<K extends keyof T>(key: K, value: T[K]): T[K] {
        const oldValue = this.data[key];
        this.data[key] = value;
        this.OnUpdated(key, value, oldValue);
        return this.data[key];
    }

    /**
     * Sets a maps key value
     * @param key The key to set
     * @param mapKey The key of the map to set
     * @param value The value to set it too
     * @returns The maps key new value
     */
    public SetMapKey<K extends keyof T>(key: K, mapKey: MapKey<T[K]>, value: MapValue<T[K]> | undefined): MapValue<T[K]> | undefined {
        const oldValue = (this.data[key] as Map<MapKey<T[K]>, MapValue<T[K]>>).get(mapKey);
        if (value === undefined) {
            (this.data[key] as Map<MapKey<T[K]>, MapValue<T[K]>>).delete(mapKey);
            this.OnMapUpdated(key, mapKey, undefined, oldValue);
            return undefined;
        }
        (this.data[key] as Map<MapKey<T[K]>, MapValue<T[K]>>).set(mapKey, value);
        this.OnMapUpdated(key, mapKey, value, oldValue);
        return value;
    }

    /**
     * Updates a keys value
     * @param key The key to update
     * @param func A function taking the old value and return the new
     * @returns The new value or undefined if its unchanged
     */
    public UpdateKey<K extends keyof T>(key: K, func: (value: T[K]) => T[K]): T[K] | undefined {
        const oldValue = this.data[key];
        let value = oldValue;
        if (typeIs(oldValue, "table")) value = ObjectUtils.deepCopy(oldValue);
        const newValue = func(value);
        if (typeIs(newValue, "table")) return this.SetKey(key, newValue);
        if (newValue === this.data[key]) return;
        return this.SetKey(key, newValue);
    }

    /**
     * Updates a maps keys value
     * @param key The key to update
     * @param mapKey The key of the map to update
     * @param func A function taking the old value and return the new
     * @returns The new value or undefined if its unchanged
     */
    public UpdateMapKey<K extends keyof T>(key: K, mapKey: MapKey<T[K]>, func: (value: MapValue<T[K]> | undefined) => MapValue<T[K]> | undefined): MapValue<T[K]> | undefined {
        const oldValue = (this.data[key] as Map<MapKey<T[K]>, MapValue<T[K]>>).get(mapKey)
        let value = oldValue;
        if (typeIs(oldValue, "table")) value = ObjectUtils.deepCopy(oldValue);
        const newValue = func(value);
        if (typeIs(newValue, "table") && typeIs(oldValue, "table")) return this.SetMapKey(key, mapKey, newValue);
        if (newValue === oldValue) return;
        return this.SetMapKey(key, mapKey, newValue);
    }

    /**
     * Updates a keys value
     * @param key The key to update
     * @param check The function to run on the value to decide wether or not to update.
     * @param func A function taking the old value and return the new
     * @returns The new value or undefined if its unchanged or if it failed
     */
    public TryUpdateKey<K extends keyof T>(key: K, check: (value: T[K]) => boolean, func: (value: T[K]) => T[K]): T[K] | undefined {
        if (!check(this.data[key])) return;
        return this.UpdateKey(key, func);
    }

    /**
     * Updates a maps keys value
     * @param key The key to update
     * @param mapKey The key of the map to update
     * @param check The function to run on the value to decide wether or not to update.
     * @param func A function taking the old value and return the new
     * @returns The new value or undefined if its unchanged
     */
    public TryUpdateMapKey<K extends keyof T>(key: K, mapKey: MapKey<T[K]>, check: (value: MapValue<T[K]> | undefined) => boolean, func: (value: MapValue<T[K]> | undefined) => MapValue<T[K]> | undefined): MapValue<T[K]> | undefined {
        const oldValue = (this.data[key] as Map<MapKey<T[K]>, MapValue<T[K]>>).get(mapKey);
        if (!check(oldValue)) return;
        return this.UpdateMapKey(key, mapKey, func);
    }

    /**Gets a keys value */
    public GetKey<K extends keyof T>(key: K): T[K] {
        const value = this.data[key];
        if (typeIs(value, "table")) return ObjectUtils.deepCopy(value);
        return value
    }

    /**Gets a maps keys value */
    public GetMapKey<K extends keyof T>(key: K, mapKey: MapKey<T[K]>): MapValue<T[K]> | undefined {
        const value = (this.data[key] as Map<MapKey<T[K]>, MapValue<T[K]>>).get(mapKey);
        if (typeIs(value, "table")) return ObjectUtils.deepCopy(value);
        return value;
    }

    /**Adds a client to the synced clients */
    public AddClient(player: Player): void {
        if ($CLIENT) return this.plugin.logger.Error(`Cannot add clients from a client`);
        if (!this.clients.includes(player)) this.clients.push(player);
        this.SendFullSync();
    }

    /**Removes a client from the synced clients */
    public RemoveClient(player: Player): void {
        if ($CLIENT) return this.plugin.logger.Error(`Cannot remove clients from a client`);
        if (this.clients.includes(player)) this.clients.remove(this.clients.indexOf(player));
    }

    /**Sends a full sync of all keys */
    public SendFullSync(): void {
        (ObjectUtils.keys(this.data) as (keyof T)[]).forEach((key) => {
            const func = this.GetSyncFunc(key as keyof T);
            if (!func) return;
            const data = this.plugin.GetKeyData(this.name, key as string);
            switch (data?.specialValueType) {
                case SpecialValueType.Map:
                    if (this.data[key as keyof T] === this.defaultData[key as keyof T]) return;
                    const map = this.data[key as keyof T] as Map<string, MapValue<T[typeof key]>>;
                    const defaultMap = this.defaultData[key as keyof T] as Map<string, MapValue<T[typeof key]>>;
                    map.keys().forEach((mapKey) => {
                        const value = map.get(mapKey);
                        if (typeIs(value, "table")) return (func as MapSyncFunc<T[typeof key]>)(mapKey as MapKey<T[typeof key]>, value);
                        if (value === defaultMap.get(mapKey)) return;
                        (func as MapSyncFunc<T[typeof key]>)(mapKey as MapKey<T[typeof key]>, value);
                    });
                    break;
                default:
                    if (typeIs(this.data[key as keyof T], "table")) return (func as CoreSyncFunc<T[typeof key]>)(this.data[key as keyof T]);
                    if (this.data[key as keyof T] === this.defaultData[key as keyof T]) return;
                    (func as CoreSyncFunc<T[typeof key]>)(this.data[key as keyof T]);
                    break;
            }
        });
    }

    /**
     * Gets all data
     * 
     * Changing this data will not sync or fire events
    */
    public GetData(): T {
        return this.data;
    }

    /**Gets all data in a specified group */
    public GetGroupedData(group: string): Partial<T> {
        const data: Partial<T> = {};
        (ObjectUtils.keys(this.data) as (keyof T)[]).forEach((key) => {
            if (!this.plugin.IsKeyInGroup(this.name, key as string, group)) return;
            data[key] = this.data[key];
        });
        return data;
    }

    /**Bulk sets keys from partial data */
    public ApplyUpdate(data: Partial<T>): void {
        const keys = ObjectUtils.keys(this.data) as (keyof T)[]
        (ObjectUtils.keys(data) as (keyof T)[]).forEach((key) => {
            if (!keys.includes(key)) return;
            this.SetKey(key, data[key] as T[keyof T]);
        });
    }

    /**Destroys this container and disconnect events */
    public Destroy(): void {
        this.onUpdated.Destroy();
        this.onDestroy.Fire();
        this.onDestroy.Destroy();
    }
}