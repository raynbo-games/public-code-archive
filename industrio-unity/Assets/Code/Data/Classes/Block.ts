import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { ToolType } from "./ToolType";
import { Signal } from "@Easy/Core/Shared/Util/Signal";
import { Asset } from "@Easy/Core/Shared/Asset";
import UserPlugin from "Code/Plugins/Players/User/UserPlugin";
import GameManager from "Code/GameManager/GameManager";
import VoxelZonePlugin from "Code/Plugins/Sector/VoxelZone/VoxelZonePlugin";
import { PlacedBlockData } from "Code/Plugins/Sector/VoxelZone/Util";

/**The base block class for Industrio */
export abstract class Block {
    /**Unique item id that this block links too */
    public abstract readonly id: number;
    /**Block voxel name */
    public abstract readonly voxel: string;
    /**Block display name */
    public abstract readonly name: string;
    /**Block system name */
    public abstract readonly systemName: string;
    /**Block display description */
    public abstract readonly description: string;
    /**Block max health */
    public abstract readonly health: number;
    /**Can the block be rotatable */
    public abstract readonly canRotate: boolean;
    /**Can the block be placed upside down */
    public abstract readonly canPlaceUpsideDown: boolean;
    /**Can the block be placed in its side */
    public abstract readonly canPlaceOnSide: boolean;
    /**Will the block remove display blocks */
    public abstract readonly isSolid: boolean;
    /**Can the block have other blocks placed on top */
    public abstract readonly isSupport: boolean;
    /**Effective tools types */
    public abstract readonly tools: Constructor<ToolType>[];
    /**Prefab for placement indicators (Client only) */
    public readonly prefab: GameObject | undefined = undefined;
    /**Checks required to pass before placement */
    public readonly placementChecks: ((zone: VoxelZonePlugin, blockData: PlacedBlockData, user?: UserPlugin) => (string | boolean)[])[] = [];
    /**Sees if the block can be placed */
    public CheckPlacement(zone: VoxelZonePlugin, blockData: PlacedBlockData, user?: UserPlugin): (string | boolean)[] {
        for (let i = 0; i < this.placementChecks.size(); i++) {
            const res = this.placementChecks[i](zone, blockData, user);
            if (!res[0]) return res;
        }
        return [true, "success"];
    }

    public dropTable: { itemId: number, quantities: number[], chances: readonly number[] }[] | undefined = undefined;
    public GetDropTable = () => {
        if (!this.dropTable) this.dropTable = [{ itemId: this.id, quantities: [1], chances: table.freeze([100]) }];
        return this.dropTable;
    }

    public defaultData: object | undefined = undefined;

    /**Fires when a block of this type is added */
    public onAdded = new Signal<[zone: VoxelZonePlugin, blockData: PlacedBlockData, user?: UserPlugin]>();
    /**Fires when a block of this type is added on the client */
    public onAddedClient = new Signal<[zone: VoxelZonePlugin, blockData: PlacedBlockData, user?: UserPlugin]>();
    /**Fires when a block of this type is added on the server */
    public onAddedServer = new Signal<[zone: VoxelZonePlugin, blockData: PlacedBlockData, user?: UserPlugin]>();

    /**Fires when a block of this type is modified */
    public onUpdated = new Signal<[zone: VoxelZonePlugin, blockData: PlacedBlockData, user?: UserPlugin]>();
    /**Fires when a block of this type is modified on the client */
    public onUpdatedClient = new Signal<[zone: VoxelZonePlugin, blockData: PlacedBlockData, user?: UserPlugin]>();
    /**Fires when a block of this type is modified on the server */
    public onUpdatedServer = new Signal<[zone: VoxelZonePlugin, blockData: PlacedBlockData, user?: UserPlugin]>();

    /**Fires when a block of this type is removed */
    public onRemoved = new Signal<[zone: VoxelZonePlugin, blockData: PlacedBlockData, user?: UserPlugin]>();
    /**Fires when a block of this type is removed on the client */
    public onRemovedClient = new Signal<[zone: VoxelZonePlugin, blockData: PlacedBlockData, user?: UserPlugin]>();
    /**Fires when a block of this type is removed on the server */
    public onRemovedServer = new Signal<[zone: VoxelZonePlugin, blockData: PlacedBlockData, user?: UserPlugin]>();

    public constructor() {
        this.onAdded.Connect((zone, blockData, user) => {
            if ($SERVER) this.onAddedServer.Fire(zone, blockData, user);
            if ($CLIENT) this.onAddedClient.Fire(zone, blockData, user);
        });
        this.onUpdated.Connect((zone, blockData, user) => {
            if ($SERVER) this.onUpdatedServer.Fire(zone, blockData, user);
            if ($CLIENT) this.onUpdatedClient.Fire(zone, blockData, user);
        });
        this.onRemoved.Connect((zone, blockData, user) => {
            if ($SERVER) this.onRemovedServer.Fire(zone, blockData, user);
            if ($CLIENT) this.onRemovedClient.Fire(zone, blockData, user);
        });
    }

    protected GetPrefab(voxel: string): GameObject | undefined {
        if (!$CLIENT) return;
        let prefab = Asset.LoadAssetIfExists(`Assets/Resources/Items/VoxelPrefabs/${voxel}Prefab.prefab`);
        if (!prefab) {
            prefab = Asset.LoadAssetIfExists(`Assets/Resources/Items/Models/${voxel}Model.prefab`);
            if (!prefab) return;
            prefab = Instantiate(prefab, GameManager.Get().systemParent);
            const collider = prefab.AddComponent<BoxCollider>();
            collider.isTrigger = true;
            collider.size = Vector3.one;
            collider.transform.position = Vector3.zero;
        }
        return prefab;
    }
}