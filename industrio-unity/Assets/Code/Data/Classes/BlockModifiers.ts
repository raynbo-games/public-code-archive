import { Block } from "Code/Data/Classes/Block"
import { FlipUtil } from "Code/Utility/FlipUtil";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { Blocks } from "Code/Data/Build/Blocks";
import { MathUtil } from "@Easy/Core/Shared/Util/MathUtil";
import { DropTableUtil } from "Code/Utility/DropTableUtil";
import VoxelZonePlugin from "Code/Plugins/Sector/VoxelZone/VoxelZonePlugin";
import { BlockMod, PlacedBlockData } from "Code/Plugins/Sector/VoxelZone/Util";
import UserPlugin from "Code/Plugins/Players/User/UserPlugin";
import { GetPrefabTimeout } from "Code/Utility/Blocks";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";

//#region BlockModifiers
/**Modifiers for blocks that can be specified in there json file */
export namespace BlockModifiers {

    /**A plowable and watered block*/
    export function Grass(block: Block, data: {top: string}): void {
        const conns = new Map<Vector3, Bin>();

        const update = (zone: VoxelZonePlugin, blockData: PlacedBlockData, user?: UserPlugin) => {
            const customData = zone.GetPlacedBlock(blockData.position)!.GetData(BlockMod.GetDefaultGrass());
            
            let targetBlock = Blocks.GetFromSystemName(data.top)!;
            if (customData.Grass.Plowed) {
                targetBlock = Blocks.FromConstructor(Blocks.SoilTop);
                if (customData.Grass.Watered && customData.Grass.Watered > 0) targetBlock = Blocks.FromConstructor(Blocks.WateredSoilTop);
            }
 
            const topPosition = blockData.position.add(Vector3.up);
            const occupyingBlock = zone.GetPlacedBlock(topPosition);
            if (!occupyingBlock?.block.isSolid) zone.SetDisplayVoxel(targetBlock, topPosition, 0);
            else zone.ClearDisplayVoxel(topPosition);
        }

        block.onAddedClient.Connect((zone, blockData, user) => {
            update(zone, blockData, user);

            conns.get(blockData.position)?.Clean();
            conns.delete(blockData.position);
            const bin = zone.bin.Extend();

            const topPosition = blockData.position.add(Vector3.up);
            bin.Add(zone.AddBlockListener(topPosition, () => {
                update(zone, blockData, user);
            }, "onAdded", "onRemoved"));
            bin.Add(() => zone.ClearDisplayVoxel(topPosition));
            conns.set(blockData.position, bin);
        });

        block.onUpdatedClient.Connect((zone, blockData, user) => update(zone, blockData, user));

        block.onRemovedClient.Connect((zone, blockData, user) => {
            conns.get(blockData.position)?.Clean();
            conns.delete(blockData.position);
        });
    }

    /**Requires a support block of a given type or any under the block to place and keep*/
    export function RequireSupport(block: Block, data: { blocks?: string[] }): void {
        if (!data.blocks) data.blocks = [];

        const check: typeof block.placementChecks[number] = (zone: VoxelZonePlugin, blockData: PlacedBlockData, user?: UserPlugin) => {
            const targetPos = blockData.position.add(MathUtil.RoundVec(MathUtil.RoundVec(FlipUtil.GetRotationFromFlipBits(blockData.rotation).mul(Vector3.down))));
            const targetBlockData = zone.GetPlacedBlock(targetPos);
            if (!targetBlockData) return [false, "missing support"];
            if (data.blocks?.includes("Soil") && targetBlockData.block.id === Blocks.FromConstructor(Blocks.Grass).id) {
                const targetCustomData = targetBlockData.GetData(BlockMod.GetDefaultGrass());
                if (targetCustomData.Grass.Plowed) return [true, "success"];
            }
            if (data.blocks!.isEmpty() && targetBlockData.block.isSupport) return [true, "success"];
            else if (data.blocks!.includes(targetBlockData.block.systemName)) return [true, "success"];
            return [false, "missing valid support"];
        }

        block.placementChecks.push((zone, blockData, user) => check(zone, blockData, user));

        const conns = new Map<Vector3, Bin>();
        block.onAddedServer.Connect((zone, blockData, user) => {
            conns.get(blockData.position)?.Clean();
            conns.delete(blockData.position);
            const bin = new Bin();
            const targetPos = blockData.position.add(MathUtil.RoundVec(MathUtil.RoundVec(FlipUtil.GetRotationFromFlipBits(blockData.rotation).mul(Vector3.down))));
            
            if (!check(zone, blockData, user)[0]) {
                if (user) zone.PlayerBreakBlock(user, blockData);
                return;
            }

            bin.Add(zone.AddBlockListener(targetPos, (_, user) => {
                if (!check(zone, blockData, user)[0]) {
                    if (user) zone.PlayerBreakBlock(user, blockData);
                    return;
                }
            }, "onRemoved", "onUpdated"));
            conns.set(blockData.position, bin);
        });
        block.onRemovedServer.Connect((zone, blockData, user) => {
            conns.get(blockData.position)?.Clean();
            conns.delete(blockData.position);
        });
    }

    /**Overrides a given blocks drop table*/
    export function OverrideDrops(block: Block, data: { drops?: DropTableUtil.Data } ): void {
        block.dropTable = data.drops !== undefined ? DropTableUtil.CreateFromData(data.drops) : [];
    }

    /**Crates a crop block that grows*/
    export function Crop(block: Block, data: {
        stages: {
            time: number,
            child: string,
        }[],
        grown: string,
    }): void {
        const conns = new Map<Vector3, Bin>();

        block.onAddedServer.Connect((zone, blockData, user) => {
            const customData = blockData.GetData(BlockMod.GetDefaultCrop());
            conns.get(blockData.position)?.Clean();
            conns.delete(blockData.position);
            const bin = new Bin();

            bin.Add(zone.onTickCrops.Connect((dt) => {
                const soilPos = blockData.position.add(MathUtil.RoundVec(MathUtil.RoundVec(FlipUtil.GetRotationFromFlipBits(blockData.rotation).mul(Vector3.down))));
                const soilBlock = zone.GetPlacedBlock(soilPos);
                if (!soilBlock) return;
                const soilData = soilBlock.GetData(BlockMod.GetDefaultGrass());

                if (soilData.Grass.Watered > 0) {
                    soilData.Grass.Watered -= dt;
                    customData.Crop.Time += dt * 1.5;
                } else customData.Crop.Time += dt;

                const lastStage = customData.Crop.Stage;
                for (let s = customData.Crop.Stage; s < data.stages.size(); s++) {
                    if (data.stages[customData.Crop.Stage].time < customData.Crop.Time) {
                        if (customData.Crop.Stage < data.stages.size()) {
                            customData.Crop.Time -= data.stages[customData.Crop.Stage].time;
                            customData.Crop.Stage += 1;
                        } else break;
                    } else break;
                }

                if (customData.Crop.Stage === data.stages.size()) {
                    zone.AddAction(() => {
                        const grownData = new PlacedBlockData(blockData.position, Blocks.GetFromSystemName(data.grown)!, blockData.rotation);
                        const canGrow = zone.CheckForCollisions(grownData, blockData.position);
                        if (canGrow) {
                            zone.ClearVoxel(blockData);
                            zone.SetVoxelPlacedBlock(grownData);
                            WaitFrame();
                        }
                    });
                } else {
                    blockData.UpdateData(customData);
                    zone.SetVoxelCustomData(blockData, undefined, lastStage !== customData.Crop.Stage);
                }

                const needsUpdate = soilData.Grass.Watered < 0;
                if (needsUpdate) soilData.Grass.Watered = 0;
                soilBlock.UpdateData(soilData);
                zone.SetVoxelCustomData(soilBlock, undefined, needsUpdate);

            }));

            conns.set(blockData.position, bin);
        });

        block.onAddedClient.Connect((zone, blockData, user) => {
            conns.get(blockData.position)?.Clean();
            conns.delete(blockData.position);
            const bin = new Bin();

            const update = (zone2: VoxelZonePlugin, blockData2: PlacedBlockData, user2?: UserPlugin) => {
                if (blockData.position !== blockData2.position) return;
                const customData = blockData2.GetData(BlockMod.GetDefaultCrop());
                const childName = data.stages[customData.Crop.Stage].child;
                if (!childName) return;
                const prefab = zone.component.voxelWorld.GetPrefabAt(blockData.position);
                if (!prefab) return;
                prefab.transform.GetDescendants().forEach((d) => d.gameObject.SetActive(false));
                prefab.transform.FindChild(childName).gameObject.SetActive(true);
            }

            bin.Add(block.onUpdatedClient.Connect((zone3, blockData3, user3) => update(zone3, blockData3, user3)));
            
            update(zone, blockData, user);

            conns.set(blockData.position, bin);
        });

        block.onRemoved.Connect((zone, blockData, user) => {
            conns.get(blockData.position)?.Clean();
            conns.delete(blockData.position);
        });
    }

    /**Crates a staged block that has multiple break stages*/
    export function Staged(block: Block, data: {
        stages: string[]
    }): void {
        block.onAddedClient.Connect((zone, blockData, user) => {
            const customData = blockData.GetData(BlockMod.GetDefaultStaged());
            const childName = data.stages[customData.Staged.Stage];
            if (!childName) return;
            let block: GameObject = GetPrefabTimeout(zone.component.voxelWorld, blockData.position);
            block.transform.GetDescendants().forEach((d) => d.gameObject.SetActive(false));
            block.transform.FindChild(childName).gameObject.SetActive(true);
        });

        block.onRemovedServer.Connect((zone, blockData, user) => {
            const customData = blockData.GetData({ ...BlockMod.GetDefaultStaged(), ...BlockMod.GetDefaultHealth(blockData.block.health) });
            customData.Staged.Stage += 1;
            if (customData.Staged.Stage === data.stages.size()) return;
            customData.Health = blockData.block.health;
            blockData.UpdateData(customData);
            zone.SetVoxelPlacedBlock(blockData);
        });
    }
}
//#endregion