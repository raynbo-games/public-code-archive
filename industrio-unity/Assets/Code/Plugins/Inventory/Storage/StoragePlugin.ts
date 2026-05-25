import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import Plugin from "Code/PluginManager/Plugin";
import { PluginPriorities } from "../../PluginPriorities";
import ContainerPlugin from "Code/Plugins/Containers/ContainerPlugin";
import { StoragePluginContainer, StoragePluginContainerData } from "./StoragePluginContainer";
import { ContainerKeyGroup } from "Code/Utility/ContainerKeyGroup";
import { ConditionalPluginMethod } from "Code/Utility/Decorators";
import { Game } from "@Easy/Core/Shared/Game";
import { Bin } from "@Easy/Core/Shared/Util/Bin";

export default class StoragePlugin extends Plugin {
    public readonly priority: number = PluginPriorities.Storage;
    public readonly tick: number = 5;
    protected readonly dependencies: Constructor<Plugin>[] = [ContainerPlugin];

    /**The owner id linked to this storage */
    public ownerId: string;

    /**User data container */
    public container: StoragePluginContainer;

    private save?: Partial<StoragePluginContainerData>;
    private stackSize?: number;
    public isStackSizeLimited: boolean = true;

    private bin = new Bin();

    /**Sets the player for this user before it initializes */
    public PreInitialize(ownerId: string, data?: { save?: Partial<StoragePluginContainerData>, container?: StoragePluginContainer, stackSize?: number }): void {
        this.ownerId = ownerId;
        this.save = data?.save;
        this.stackSize = data?.stackSize;
        if (data?.container) this.container = data.container;
    }

    @ConditionalPluginMethod(Game.IsServer())
    protected InitializeServer(): void {
        this.container = this.GetRef(ContainerPlugin).CreateContainer(StoragePluginContainer, { instanceKey: this.ownerId });
        this.container.Load(this.ownerId, this.save);
        if (this.stackSize) this.container.SetKey("stackSize", this.stackSize);
        const stackSize = this.container.GetKey("stackSize");
        if (stackSize <= 0) this.isStackSizeLimited = false;
    }

    protected Shutdown(): void {
        this.bin.Clean();
    }

    @ConditionalPluginMethod(Game.IsServer())
    protected ShutdownServer(): void {
        if (!this.container) return;
        this.GetRef(ContainerPlugin).DestroyContainer(this.container);
    }

    @ConditionalPluginMethod(Game.IsClient())
    protected InitializeClient(): void {
        this.container.onDestroy.Connect(() => this.QueueShutdown());
        const stackSize = this.container.GetKey("stackSize");
        if (stackSize <= 0) this.isStackSizeLimited = false;
    }

    public Serialize(): Partial<StoragePluginContainerData> {
        this.container.UpdateKey("inventory", (inventory) => {
            inventory.forEach((value, key) => {
                if (value === 0) inventory.delete(key);
            });
            return inventory;
        });
        return this.container.GetGroupedData(ContainerKeyGroup.Saved);
    }

    @ConditionalPluginMethod(Game.IsServer())
    public Give(item: number, quantity: number): void {
        this.container.UpdateMapKey("inventory", `${item}`, (value) => {
            if (!value) return quantity;
            return value + quantity;
        });
    }

    @ConditionalPluginMethod(Game.IsServer())
    public TryGive(item: number, quantity: number): boolean {
        if (!this.CanGive(item, quantity)) return false;
        this.Give(item, quantity);
        return true;
    }

    @ConditionalPluginMethod(Game.IsServer())
    public GiveMany(items: [item: number, quantity: number][]): void {
        items.forEach((item) => (this.Give(item[0], item[1])));
    }

    @ConditionalPluginMethod(Game.IsServer())
    public TryGiveMany(items: [item: number, quantity: number][]): boolean {
        if (!this.CanGiveMany(items)) return false;

        this.GiveMany(items);
        return true;
    }

    @ConditionalPluginMethod(Game.IsServer())
    public Take(item: number, quantity: number): void {
        this.container.UpdateMapKey("inventory", `${item}`, (value) => {
            if (!value) return -quantity;
            return value - quantity;
        });
    }

    @ConditionalPluginMethod(Game.IsServer())
    public TryTake(item: number, quantity: number): boolean {
        if (!this.CanTake(item, quantity)) return false;
        this.Take(item, quantity);
        return true;
    }

    @ConditionalPluginMethod(Game.IsServer())
    public TakeMany(items: [item: number, quantity: number][]): void {
        items.forEach((item) => (this.Take(item[0], item[1])));
    }

    @ConditionalPluginMethod(Game.IsServer())
    public TryTakeMany(items: [item: number, quantity: number][]): boolean {
        if (!this.CanTakeMany(items)) return false;
        this.TakeMany(items);
        return true;
    }

    @ConditionalPluginMethod(Game.IsServer())
    public TrySwapItems(take: [item: number, quantity: number][], give: [item: number, quantity: number][]): boolean {
        if (!this.CanSwapItems(take, give)) return false;
        this.SwapItems(take, give);
        return true;
    }

    @ConditionalPluginMethod(Game.IsServer())
    public SwapItems(take: [item: number, quantity: number][], give: [item: number, quantity: number][]): void {
        this.TakeMany(take);
        this.GiveMany(give);
    }

    public CanGiveMany(items: [item: number, quantity: number][]): boolean {
        if (!this.isStackSizeLimited) return true;

        let canGive = true;
        items.forEach((item) => {
            if (item[1] + (this.container.GetMapKey("inventory", `${item[0]}`) ?? 0) > this.container.GetKey("stackSize")) canGive = false;
        });
        return canGive;
    }

    public CanTakeMany(items: [item: number, quantity: number][]): boolean {
        let canTake = true;
        items.forEach((item) => {
            const current = this.container.GetMapKey("inventory", `${item[0]}`) ?? 0;
            if (current - item[1] < 0) canTake = false;
        });
        return canTake
    }

    public MaxQuantityTakeMany(items: [item: number, quantity: number][]): number {
        let quantity = math.huge;
        items.forEach((item) => {
            const current = this.container.GetMapKey("inventory", `${item[0]}`) ?? 0;
            quantity = math.min(quantity, math.floor(current / item[1]));
        });
        if (quantity === math.huge) quantity = 0;
        return quantity;
    }

    public CanSwapItems(take: [item: number, quantity: number][], give: [item: number, quantity: number][]): boolean {
        if (!this.CanTakeMany(take)) return false;
        return this.CanGiveMany(give);
    }

    public CanTake(item: number, quantity: number): boolean {
        return (this.container.GetMapKey("inventory", `${item}`) ?? 0) >= quantity;
    }

    public CanGive(item: number, quantity: number): boolean {
        if (!this.isStackSizeLimited) return true;
        return quantity + (this.container.GetMapKey("inventory", `${item}`) ?? 0) > this.container.GetKey("stackSize");
    }

    public GetQuantity(item: number): number {
        return this.container.GetMapKey("inventory", `${item}`) ?? 0;
    }

    public TrackQuantity(item: number, func: (quantity: number, oldQuantity: number) => void): () => void {
        const conn = this.container.onMapUpdated.Connect((key, mapKey, value, oldValue) => {
            if (key !== "inventory") return;
            if (mapKey !== tostring(item)!) return;
            func(value ?? 0, oldValue ?? 0);
        });
        this.bin.Add(conn);
        return conn;
    }
}