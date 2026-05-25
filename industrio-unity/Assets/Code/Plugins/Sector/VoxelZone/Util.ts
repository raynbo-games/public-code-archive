import ObjectUtils from "@Easy/Core/Shared/Util/ObjectUtils";
import { Block } from "Code/Data/Classes/Block";
import UserPlugin from "Code/Plugins/Players/User/UserPlugin";
import { FlipUtil } from "Code/Utility/FlipUtil";

export type BlockEvents = keyof BlockEventListeners;

export type BlockEventListenerFunction = (placedBlock: PlacedBlockData, user?: UserPlugin) => void;

export interface BlockEventListeners {
    onAdded?: Map<number, BlockEventListenerFunction>,
    onRemoved?: Map<number, BlockEventListenerFunction>,
    onUpdated?: Map<number, BlockEventListenerFunction>,
}

export class PlacedBlockDataPacket {
    public readonly position: Vector3;
    public readonly rotation: FlipUtil.Flip;
    public readonly blockId: number;
    public readonly decodedData?: object;

    public constructor(position: Vector3, blockId: number, rotation: FlipUtil.Flip = 0, decodedData?: object) {
        this.position = position;
        this.blockId = blockId;
        this.rotation = rotation;
        this.decodedData = decodedData;
    }
}

export class PlacedBlockData {
    public readonly position: Vector3;
    public readonly rotation: FlipUtil.Flip;
    public readonly block: Block;
    public data?: BinaryBlob;
    private decodedData?: object;

    public constructor(position: Vector3, block: Block, rotation: FlipUtil.Flip = 0, data?: object) {
        this.position = position;
        this.block = block;
        this.rotation = rotation;
        this.UpdateData(data);
    }

    /**
     * Gets the data from the voxel data.
     * @param defaultData The default values of the required data.
     * @returns The placed block data.
     */
    public GetData<T extends object, P extends Partial<T>>(defaultData: P): P {
        if (!this.decodedData) this.decodedData = {};
        this.decodedData = {
            ...defaultData,
            ...this.decodedData,
        };
        return this.decodedData as P;
    }

    public UpdateData(data?: object): BinaryBlob | undefined {
        this.decodedData = data;
        if (!data) this.data = undefined;
        else this.data = new BinaryBlob(data);
        return this.data;
    }

    public GetNet(): PlacedBlockDataPacket {
        return new PlacedBlockDataPacket(this.position, this.block.id, this.rotation, this.decodedData);
    }
}

export namespace BlockMod {
    const Health = { Health: 0 };
    export type Health = typeof Health;
    export function GetDefaultHealth(health: number): Health {
        const data = ObjectUtils.deepCopy(Health);
        data.Health = health;
        return data;
    }

    const Grass = { Grass: { Plowed: false, Watered: 0 } };
    export type Grass = typeof Grass;
    export function GetDefaultGrass(): Grass {
        return ObjectUtils.deepCopy(Grass);
    }

    const Crop = { Crop: { Stage: 0, Time: 0 } };
    export type Crop = typeof Crop;
    export function GetDefaultCrop(): Crop {
        return ObjectUtils.deepCopy(Crop);
    }

    const Staged = { Staged: { Stage: -1 } };
    export type Staged = typeof Staged;
    export function GetDefaultStaged(): Staged {
        return ObjectUtils.deepCopy(Staged);
    }

}