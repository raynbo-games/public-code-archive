import StringUtils from "@Easy/Core/Shared/Types/StringUtil";
import { Block } from "Code/Data/Classes/Block";

export namespace FlipUtil {
    export enum Flip {
        Front = 0,
        Right = 1,
        Back = 2,
        Left = 3,
        FrontUpsideDown = 4,
        RightUpsideDown = 5,
        BackUpsideDown = 6,
        LeftUpsideDown = 7,
        FrontSide = 8,
        RightSide = 9,
        BackSide = 10,
        LeftSide = 11,
    }

    export enum Side {
        Normal = 0,
        UpsideDown = 4,
        Side = 8,
    }

    export function GetVoxelWithFlip(voxel: string, flip: Flip): {
        flip: number,
        voxel: string,
    } {
        return {
            flip: flip >= 8 ? flip - 8 : flip,
            voxel: flip >= 8 ? `${voxel}.Side` : voxel,
        }
    }

    export function GetFlipFromRotationAndVoxel(voxel: string, flip: Flip): Flip {
        if (StringUtils.endsWith(voxel, ".Side")) {
            return flip + 8;
        } else return flip;
    }

    export function GetFlip(rotation: number, side: Side): Flip {
        return side + rotation;
    }

    export function GetNextRotation(block: Block, rotation: number): number {
        if (!block.canRotate) return 0;
        if (rotation === 3) return 0;
        return rotation + 1;
    }

    export function GetNextSide(block: Block, side: Side): Side {
        if (!block.canPlaceOnSide && !block.canPlaceUpsideDown) return Side.Normal;
        if (block.canPlaceOnSide && !block.canPlaceUpsideDown) {
            if (side === Side.Normal) return Side.Side;
            return Side.Normal;
        };
        if (block.canPlaceUpsideDown && !block.canPlaceOnSide) {
            if (side === Side.Normal) return Side.UpsideDown;
            return Side.Normal;
        };
        if (side === 8) side = 0;
        else side = side + 4;
        return side;
    }

    export function GetRotationFromFlipBits(flip: Flip): Quaternion {
        switch (flip) {
            case Flip.Front:
                return Quaternion.identity;
            case Flip.Right:
                return Quaternion.Euler(0, 90, 0);
            case Flip.Back:
                return Quaternion.Euler(0, 180, 0);
            case Flip.Left:
                return Quaternion.Euler(0, 270, 0);
            case Flip.FrontUpsideDown:
                return Quaternion.Euler(0, 0, 180);
            case Flip.RightUpsideDown:
                return Quaternion.Euler(0, 90, 180);
            case Flip.BackUpsideDown:
                return Quaternion.Euler(0, 180, 180);
            case Flip.LeftUpsideDown:
                return Quaternion.Euler(0, 270, 180);
            case Flip.FrontSide:
                return Quaternion.Euler(0, 0, 90);
            case Flip.RightSide:
                return Quaternion.Euler(0, 90, 90);
            case Flip.BackSide:
                return Quaternion.Euler(0, 180, 90);
            case Flip.LeftSide:
                return Quaternion.Euler(0, 270, 90);
        }
    }
}