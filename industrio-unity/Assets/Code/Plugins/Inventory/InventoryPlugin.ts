import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import Plugin from "Code/PluginManager/Plugin";
import { PluginPriorities } from "../PluginPriorities";
import PluginManager from "Code/PluginManager/PluginManager";
import ContainerPlugin from "../Containers/ContainerPlugin";
import StoragePlugin from "./Storage/StoragePlugin";
import { StoragePluginContainer, StoragePluginContainerData } from "./Storage/StoragePluginContainer";
import { ConditionalPluginMethod } from "Code/Utility/Decorators";
import { Game } from "@Easy/Core/Shared/Game";

export default class InventoryPlugin extends Plugin {
    public readonly priority: number = PluginPriorities.Inventory;
    public readonly tick: number = 1;
    protected readonly dependencies: Constructor<Plugin>[] = [ContainerPlugin];

    /**Maps ownerIds to storages */
    public readonly storages = new Map<string, StoragePlugin>();

    @ConditionalPluginMethod(Game.IsServer())
    public AddStorage(ownerId: string, save?: Partial<StoragePluginContainerData>): StoragePlugin {
        const storage = PluginManager.Get().CreatePlugin(StoragePlugin, ownerId);
        storage.PreInitialize(ownerId, { save: save });
        this.storages.set(ownerId, storage);
        return storage;
    }

    public RemoveStorage(ownerId: string): StoragePlugin {
        const storage = this.storages.get(ownerId)!;
        storage.QueueShutdown();
        this.storages.delete(ownerId);
        return storage;
    }

    @ConditionalPluginMethod(Game.IsClient())
    public LoadStorageFromServer(ownerId: string): StoragePlugin | undefined {
        const container = this.GetRef(ContainerPlugin).SyncContainerFromServer(StoragePluginContainer, ownerId);
        if (!container) return;
        const storage = PluginManager.Get().CreatePlugin(StoragePlugin, ownerId);
        storage.PreInitialize(ownerId, { container: container });
        this.storages.set(ownerId, storage);
        storage.onShutdown.Connect(() => this.RemoveStorage(ownerId));
        return storage;
    }
}