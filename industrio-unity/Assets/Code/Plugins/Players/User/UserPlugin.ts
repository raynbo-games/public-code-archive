import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import Plugin from "Code/PluginManager/Plugin";
import { PluginPriorities } from "../../PluginPriorities";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { Platform } from "@Easy/Core/Shared/Airship";
import { UserPluginContainer, UserPluginContainerData } from "./UserPluginContainer";
import ContainerPlugin from "Code/Plugins/Containers/ContainerPlugin";
import { ContainerKeyGroup } from "Code/Utility/ContainerKeyGroup";
import GameManager from "Code/GameManager/GameManager";
import { Sector, SectorArea } from "Code/Plugins/Sector/SectorType";
import InventoryPlugin from "Code/Plugins/Inventory/InventoryPlugin";
import StoragePlugin from "Code/Plugins/Inventory/Storage/StoragePlugin";
import { PlayerTransferData } from "./PlayerTransferData";
import { ConditionalPluginMethod } from "Code/Utility/Decorators";
import { Game } from "@Easy/Core/Shared/Game";
import ObjectUtils from "@Easy/Core/Shared/Util/ObjectUtils";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { Items } from "Code/Data/Build/Items";
import { Item } from "Code/Data/Classes/Item";
import { SignalPriority } from "@Easy/Core/Shared/Util/Signal";
import ItemDropComponent from "Code/Components/ItemDropComponent";
import SoundPlugin, { SoundType } from "Code/Plugins/Sound/SoundPlugin";
import { AnimationTarget, CharacterAnimations } from "Code/GameManager/AnimationContainer";

export default class UserPlugin extends Plugin {
    public readonly priority: number = PluginPriorities.User;
    public readonly tick: number = 1;
    protected readonly dependencies: Constructor<Plugin>[] = [ContainerPlugin, InventoryPlugin, SoundPlugin];

    /**The player linked to this user */
    public player: Player;
    /**Player inventory */
    public inventory: StoragePlugin;

    /**User data container */
    public container: UserPluginContainer;

    public drops: ItemDropComponent[] = [];

    public transferring: boolean = false;

    public bin = new Bin();

    public tool: GameObject | undefined;

    /**Sets the player for this user before it initializes */
    public PreInitialize(player: Player, container?: UserPluginContainer): void {
        this.player = player;
        if (container) this.container = container;
    }

    @ConditionalPluginMethod(Game.IsServer())
    protected InitializeServer(): void {
        //Loads user data
        const key = UserPlugin.GetSaveKey(this.player);
        const lockResult = Platform.Server.DataStore.LockKeyOrStealSafely(key).await();
        if (!lockResult[0]) this.logger.Error(`Error trying to unlock key ${this.player.username}: ${lockResult[1]}`);
        if (!lockResult[1]) this.logger.Error(`Cannot unlock user data key for ${this.player.username}`);
        let dataResult = Platform.Server.DataStore.GetKey(key).await();
        if (!dataResult[0]) this.logger.Error(`Cannot get user data key for ${this.player.username}`);
        if (!dataResult[1] || ObjectUtils.isEmpty(dataResult[1])) dataResult = Platform.Server.DataStore.GetKey(`_DEFAULT:USER`).await();
        let save = dataResult[1] as Partial<UserPluginContainerData> | undefined;
        const transferData = this.player.serverTransferData as PlayerTransferData["Server"] | undefined;
        let joining = "";
        if (transferData && "Joining" in transferData) {
            joining = transferData["Joining"] as string;
            this.logger.Send("Joining Player");
        } else {
            const didTransfer = GameManager.Get().TransferPlayerToServerIfNeeded(this.player, save?.sector ?? Sector.Industria, save?.area ?? SectorArea.PlayerZones);
            this.logger.Send(didTransfer ? "Transferring Player" : "Loading Player");
            if (didTransfer) {
                this.transferring = true;
                Platform.Server.DataStore.UnlockKey(key).await();
                this.QueueShutdown();
                return;
            }
        }
        this.container = this.GetRef(ContainerPlugin).CreateContainer(UserPluginContainer, { instanceKey: this.player.userId });
        if (save) this.container.ApplyUpdate(save);
        GameManager.Get().onUpdateLoadStatus.server.FireClient(this.player, "Loading Inventory", 60);
        if (joining !== undefined && joining !== "") this.container.SetKey("joining", joining);

        this.inventory = this.GetRef(InventoryPlugin).AddStorage(this.player.userId, this.container.GetKey("inventorySave"));
    }

    @ConditionalPluginMethod(Game.IsServer())
    protected ShutdownServer(): void {
        if (!this.container) return;
        this.drops.forEach((drop) => drop.ForcePickup());
        this.container.SetKey("inventorySave", this.inventory.Serialize());
        const key = UserPlugin.GetSaveKey(this.player);
        const save = this.container.GetGroupedData(ContainerKeyGroup.Saved);
        Platform.Server.DataStore.SetKey(key, save).await();
        Platform.Server.DataStore.UnlockKey(key).await();
        this.GetRef(ContainerPlugin).DestroyContainer(this.container);
        this.inventory.QueueShutdown();
    }

    protected Shutdown(): void {
        this.bin.Clean();
    }

    @ConditionalPluginMethod(Game.IsClient())
    protected InitializeClient(): void {
        this.container.onDestroy.Connect(() => this.QueueShutdown());
        this.inventory = this.GetRef(InventoryPlugin).LoadStorageFromServer(this.player.userId)!;
        this.player.ObserveCharacter(() => this.EquipToolAccessory());
    }

    /**Sends the user to another server with the given type */
    @ConditionalPluginMethod(Game.IsServer())
    public SwitchServerType(sector: Sector, area: SectorArea): boolean {
        this.container.SetKey("sector", sector);
        this.container.SetKey("area", area);
        return GameManager.Get().TransferPlayerToServerIfNeeded(this.player, sector, area);
    }

    /**Sends the user to another server with the given type */
    @ConditionalPluginMethod(Game.IsServer())
    public SendHome(): boolean {
        this.GetRef(SoundPlugin).PlayAudio("Portal", SoundType.Interaction);
        const sector = this.container.GetKey("sector");
        const area = this.container.GetKey("area"); 
        const transferring = GameManager.Get().TransferPlayerToServer(this.player, sector, area);
        this.transferring = transferring;
        return transferring;
    }

    public static GetSaveKey(player: Player): string {
        return `USER:${player.userId}`;
    }

    public GetEquippedItem(): Item | undefined {
        const slot = tostring(this.container.GetMapKey("toolbar", "A"))!;
        if (slot === "0") return undefined;
        const itemId = this.container.GetMapKey("toolbar", slot)!;
        if (itemId === 0) return undefined;
        return Items.FromID(itemId);
    }

    public ConnectEquippedItemChanged(func: (item: Item | undefined) => void, priority: SignalPriority = SignalPriority.NORMAL): () => void {
        const conn = this.container.onMapUpdated.ConnectWithPriority(priority, (key, mapKey, value, oldValue) => {
            if (key !== "toolbar") return;
            func(this.GetEquippedItem());
        });
        task.spawn(() => func(this.GetEquippedItem()));
        this.bin.Add(conn);
        return conn;
    }

    @ConditionalPluginMethod(Game.IsClient())
    public EquipToolAccessory(): void {
        if (!this.tool) {
            this.player.character?.accessoryBuilder.RemoveBySlot(AccessorySlot.RightHand);
            this.player.character?.animationHelper.StopAnimation(CharacterAnimationLayer.OVERRIDE_2, 0.1);
            this.player.character?.animationHelper.StopAnimation(CharacterAnimationLayer.OVERRIDE_1, 0.1);
        } else {
            const accessory = this.tool.GetComponent<AccessoryComponent>()!;
            this.player.character?.accessoryBuilder.Add(accessory);
            this.player.character?.animationHelper.PlayAnimation(
                GameManager.Get().animations.Get(
                    AnimationTarget.Character,
                    CharacterAnimations.HoldItem
                ), CharacterAnimationLayer.OVERRIDE_1, 0.1);
        }
    }

    @ConditionalPluginMethod(Game.IsClient())
    public PlayAnimation(animation: CharacterAnimations): void {
        this.player.character?.animationHelper.PlayAnimation(
            GameManager.Get().animations.Get(
                AnimationTarget.Character,
                animation
            ), CharacterAnimationLayer.OVERRIDE_2, 0);
    }

    @ConditionalPluginMethod(Game.IsClient())
    public RemoveToolAccessory(): void {
        this.tool = undefined;
        this.EquipToolAccessory();
    }

    @ConditionalPluginMethod(Game.IsClient())
    public UpdateToolAccessory(itemId: number): void {
        if (itemId === 0) return this.RemoveToolAccessory();
        this.tool = Items.FromID(itemId)!.tool;
        this.EquipToolAccessory();
    }

    @ConditionalPluginMethod(Game.IsServer())
    public AddDrop(drop: ItemDropComponent): void {
        this.drops.push(drop);
        drop.onPickup.Connect(() => this.drops.remove(this.drops.indexOf(drop)));
    }
}