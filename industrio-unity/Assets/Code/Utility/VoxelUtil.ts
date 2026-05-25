import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";

export namespace VoxelUtil {
    /**Chunk width. */
    export const ChunkSize = VoxelWorld.chunkSize;
    /**Chunk width squared. */
    export const ChunkArea = ChunkSize * ChunkSize;

    /**
     * Gets the chunk position that a global position is in.
     * @param position The global position in the voxel world.
     * @returns The chunk position in the voxel world that contains that position,
     */
    export function WorldPosToChunkKey(position: Vector3): Vector3 {
        const chunkX = position.x >= 0
            ? position.x >> ChunkSize
            : -(-(position.x + 1) >> ChunkSize) - 1;
        const chunkY = position.y >= 0
            ? position.y >> ChunkSize
            : -(-(position.y + 1) >> ChunkSize) - 1;
        const chunkZ = position.z >= 0
            ? position.z >> ChunkSize
            : -(-(position.z + 1) >> ChunkSize) - 1;

        return new Vector3(chunkX, chunkY, chunkZ);
    }

    /**
     * Gets a chunk position that a global position is contained in.
     * @param position The global position to get a chunk position for.
     * @returns The chunk position the global position is contained in.
     */
    export function WorldPosToChunkPos(position: Vector3) {
        return position.sub(WorldPosToChunkKey(position).mul(ChunkSize));
    }

    /**
     * Gets a voxel index with its chunk from its global position.
     * @param position The global position of the voxel.
     * @returns The voxel index within its chunk.
     */
    export function WorldPosToVoxelIndex(position: Vector3) {
        const localPos = WorldPosToChunkKey(position);
        return localPos.x + localPos.y * ChunkSize + localPos.z * ChunkArea;
    }

    /**
     * Gets the local chunk position from a voxels index within a chunk.
     * @param index The voxel index within its chunk.
     * @returns Local voxel position within its chunk.
     */
    export function VoxelChunkIndexToLocalPos(index: number): Vector3 {
        const positionZ = math.floor(index / ChunkArea);
        const remainder = index % ChunkArea;
        const positionY = math.floor(remainder / ChunkSize);
        const positionX = remainder % ChunkSize;
        return new Vector3(positionX, positionY, positionZ);
    }

    /**
     * Executes a function in all non-air voxels in a given voxel world.
     * @param voxelWorld Target world to get voxels from.
     * @param func Function to run per non-air voxel.
     * @param execPerFrame Number of voxels that run per frame. (prevents execution timeout)
     */
    export function ExecuteAllVoxels(voxelWorld: VoxelWorld, func: (position: Vector3, voxelData: number, customData: BinaryBlob | undefined) => void, execPerFrame: number = 100): void {
        let execCount = 0;
        const chunks = voxelWorld.GetChunks();
        for (let chunkIndex = 0; chunkIndex < chunks.size(); chunkIndex++) {
            const chunk = chunks[chunkIndex];
            const chunkPos = VoxelWorld.GetChunkKey(chunk);
            const voxelKeys = VoxelWorld.GetVoxelKeysInChunk(chunk);
            for (let keyIndex = 0; keyIndex < voxelKeys.size(); keyIndex++) {
                const voxelKey = voxelKeys[keyIndex];
                const voxelData = VoxelWorld.GetVoxelDataFromKey(chunk, voxelKey);
                const position = VoxelChunkIndexToLocalPos(voxelKey).add(chunkPos.mul(ChunkSize));
                func(position, voxelData, VoxelWorld.GetVoxelCustomDataFromKey(chunk, voxelKey));
                execCount++;
                if (execCount % execPerFrame) WaitFrame();
            }
        }
    }
}