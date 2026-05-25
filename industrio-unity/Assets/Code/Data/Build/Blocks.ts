import { Block } from "Code/Data/Classes/Block"
import { FlipUtil } from "Code/Utility/FlipUtil";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { MathUtil } from "@Easy/Core/Shared/Util/MathUtil";
import { DropTableUtil } from "Code/Utility/DropTableUtil";
import VoxelZonePlugin from "Code/Plugins/Sector/VoxelZone/VoxelZonePlugin";
import { BlockMod, PlacedBlockData } from "Code/Plugins/Sector/VoxelZone/Util";
import UserPlugin from "Code/Plugins/Players/User/UserPlugin";
import { GetPrefabTimeout } from "Code/Utility/Blocks";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { ToolType } from "../Classes/ToolType";
import { ToolTypes } from "./ToolTypes";

/**A generated namespace for all blocks in the game */
export namespace Blocks {


    /**The block class for HubPortal constructor */
    export class HubPortal extends Block {
        public readonly id: number = 1;
        public readonly voxel: string = `HubPortal`;
        public readonly name: string = `Hub Portal`;
        public readonly systemName: string = `HubPortal`;
        public readonly description: string = ``;
        public readonly health: number = 0;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.OverrideDrops(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The HubPortal recipe list constructor by id */
    export const _1 = HubPortal;


    /**The block class for PlayerZonePortal constructor */
    export class PlayerZonePortal extends Block {
        public readonly id: number = 6;
        public readonly voxel: string = `PlayerZonePortal`;
        public readonly name: string = `Player Zone Portal`;
        public readonly systemName: string = `PlayerZonePortal`;
        public readonly description: string = ``;
        public readonly health: number = 0;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.OverrideDrops(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The PlayerZonePortal recipe list constructor by id */
    export const _6 = PlayerZonePortal;


    /**The block class for Anvil constructor */
    export class Anvil extends Block {
        public readonly id: number = 8;
        public readonly voxel: string = `Anvil`;
        public readonly name: string = `Anvil`;
        public readonly systemName: string = `Anvil`;
        public readonly description: string = ``;
        public readonly health: number = 60;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The Anvil recipe list constructor by id */
    export const _8 = Anvil;


    /**The block class for BasicWorkbench constructor */
    export class BasicWorkbench extends Block {
        public readonly id: number = 11;
        public readonly voxel: string = `BasicWorkbench`;
        public readonly name: string = `Basic Workbench`;
        public readonly systemName: string = `BasicWorkbench`;
        public readonly description: string = ``;
        public readonly health: number = 60;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The BasicWorkbench recipe list constructor by id */
    export const _11 = BasicWorkbench;


    /**The block class for IndustrialWorkbench constructor */
    export class IndustrialWorkbench extends Block {
        public readonly id: number = 12;
        public readonly voxel: string = `IndustrialWorkbench`;
        public readonly name: string = `Industrial Workbench`;
        public readonly systemName: string = `IndustrialWorkbench`;
        public readonly description: string = ``;
        public readonly health: number = 60;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The IndustrialWorkbench recipe list constructor by id */
    export const _12 = IndustrialWorkbench;


    /**The block class for StarterWorkbench constructor */
    export class StarterWorkbench extends Block {
        public readonly id: number = 13;
        public readonly voxel: string = `StarterWorkbench`;
        public readonly name: string = `Starter Workbench`;
        public readonly systemName: string = `StarterWorkbench`;
        public readonly description: string = ``;
        public readonly health: number = 60;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The StarterWorkbench recipe list constructor by id */
    export const _13 = StarterWorkbench;


    /**The block class for Workbench constructor */
    export class Workbench extends Block {
        public readonly id: number = 15;
        public readonly voxel: string = `Workbench`;
        public readonly name: string = `Workbench`;
        public readonly systemName: string = `Workbench`;
        public readonly description: string = ``;
        public readonly health: number = 60;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The Workbench recipe list constructor by id */
    export const _15 = Workbench;


    /**The block class for Conveyor constructor */
    export class Conveyor extends Block {
        public readonly id: number = 16;
        public readonly voxel: string = `Conveyor`;
        public readonly name: string = `Conveyor`;
        public readonly systemName: string = `Conveyor`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The Conveyor recipe list constructor by id */
    export const _16 = Conveyor;


    /**The block class for ConveyorLeft constructor */
    export class ConveyorLeft extends Block {
        public readonly id: number = 17;
        public readonly voxel: string = `ConveyorLeft`;
        public readonly name: string = `Conveyor Left`;
        public readonly systemName: string = `ConveyorLeft`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.OverrideDrops(this, {
              drops: [
                {
                  item: "Conveyor",
                  quantity: 1
                }
              ]
            });
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The ConveyorLeft recipe list constructor by id */
    export const _17 = ConveyorLeft;


    /**The block class for ConveyorMerger constructor */
    export class ConveyorMerger extends Block {
        public readonly id: number = 18;
        public readonly voxel: string = `ConveyorMerger`;
        public readonly name: string = `Conveyor Merger`;
        public readonly systemName: string = `ConveyorMerger`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The ConveyorMerger recipe list constructor by id */
    export const _18 = ConveyorMerger;


    /**The block class for ConveyorRampDown constructor */
    export class ConveyorRampDown extends Block {
        public readonly id: number = 19;
        public readonly voxel: string = `ConveyorRampDown`;
        public readonly name: string = `Conveyor Ramp Down`;
        public readonly systemName: string = `ConveyorRampDown`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.OverrideDrops(this, {
              drops: [
                {
                  item: "Conveyor",
                  quantity: 3
                }
              ]
            });
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The ConveyorRampDown recipe list constructor by id */
    export const _19 = ConveyorRampDown;


    /**The block class for ConveyorRampUp constructor */
    export class ConveyorRampUp extends Block {
        public readonly id: number = 20;
        public readonly voxel: string = `ConveyorRampUp`;
        public readonly name: string = `Conveyor Ramp Up`;
        public readonly systemName: string = `ConveyorRampUp`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.OverrideDrops(this, {
              drops: [
                {
                  item: "Conveyor",
                  quantity: 3
                }
              ]
            });
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The ConveyorRampUp recipe list constructor by id */
    export const _20 = ConveyorRampUp;


    /**The block class for ConveyorRandomizer constructor */
    export class ConveyorRandomizer extends Block {
        public readonly id: number = 21;
        public readonly voxel: string = `ConveyorRandomizer`;
        public readonly name: string = `Conveyor Randomizer`;
        public readonly systemName: string = `ConveyorRandomizer`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The ConveyorRandomizer recipe list constructor by id */
    export const _21 = ConveyorRandomizer;


    /**The block class for ConveyorRight constructor */
    export class ConveyorRight extends Block {
        public readonly id: number = 22;
        public readonly voxel: string = `ConveyorRight`;
        public readonly name: string = `Conveyor Right`;
        public readonly systemName: string = `ConveyorRight`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.OverrideDrops(this, {
              drops: [
                {
                  item: "Conveyor",
                  quantity: 1
                }
              ]
            });
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The ConveyorRight recipe list constructor by id */
    export const _22 = ConveyorRight;


    /**The block class for ConveyorSplitter constructor */
    export class ConveyorSplitter extends Block {
        public readonly id: number = 23;
        public readonly voxel: string = `ConveyorSplitter`;
        public readonly name: string = `Conveyor Splitter`;
        public readonly systemName: string = `ConveyorSplitter`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The ConveyorSplitter recipe list constructor by id */
    export const _23 = ConveyorSplitter;


    /**The block class for ConveyorSplitterFiltered constructor */
    export class ConveyorSplitterFiltered extends Block {
        public readonly id: number = 24;
        public readonly voxel: string = `ConveyorSplitterFiltered`;
        public readonly name: string = `Conveyor Splitter Filtered`;
        public readonly systemName: string = `ConveyorSplitterFiltered`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The ConveyorSplitterFiltered recipe list constructor by id */
    export const _24 = ConveyorSplitterFiltered;


    /**The block class for Smelter constructor */
    export class Smelter extends Block {
        public readonly id: number = 25;
        public readonly voxel: string = `Smelter`;
        public readonly name: string = `Smelter`;
        public readonly systemName: string = `Smelter`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The Smelter recipe list constructor by id */
    export const _25 = Smelter;


    /**The block class for CoalRock constructor */
    export class CoalRock extends Block {
        public readonly id: number = 35;
        public readonly voxel: string = `CoalRock`;
        public readonly name: string = `Coal Rock`;
        public readonly systemName: string = `CoalRock`;
        public readonly description: string = ``;
        public readonly health: number = 60;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = true;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {});
            BlockModifiers.Staged(this, {
              stages: [
                "1"
              ]
            });
            BlockModifiers.OverrideDrops(this, {
              drops: [
                {
                  item: "Coal",
                  quantity: 4,
                  table: [
                    [
                      1,
                      20
                    ],
                    [
                      2,
                      30
                    ],
                    [
                      3,
                      30
                    ],
                    [
                      4,
                      10
                    ]
                  ]
                }
              ]
            });
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The CoalRock recipe list constructor by id */
    export const _35 = CoalRock;


    /**The block class for IronRock constructor */
    export class IronRock extends Block {
        public readonly id: number = 36;
        public readonly voxel: string = `IronRock`;
        public readonly name: string = `Iron Rock`;
        public readonly systemName: string = `IronRock`;
        public readonly description: string = ``;
        public readonly health: number = 80;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = true;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {});
            BlockModifiers.Staged(this, {
              stages: [
                "1"
              ]
            });
            BlockModifiers.OverrideDrops(this, {
              drops: [
                {
                  item: "IronOre",
                  quantity: 4,
                  table: [
                    [
                      1,
                      20
                    ],
                    [
                      2,
                      30
                    ],
                    [
                      3,
                      30
                    ],
                    [
                      4,
                      10
                    ]
                  ]
                },
                {
                  item: "CrystallizedIron",
                  table: [
                    [
                      1,
                      5
                    ]
                  ]
                }
              ]
            });
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The IronRock recipe list constructor by id */
    export const _36 = IronRock;


    /**The block class for StoneRock constructor */
    export class StoneRock extends Block {
        public readonly id: number = 37;
        public readonly voxel: string = `StoneRock`;
        public readonly name: string = `Stone Rock`;
        public readonly systemName: string = `StoneRock`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = true;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {});
            BlockModifiers.Staged(this, {
              stages: [
                "1"
              ]
            });
            BlockModifiers.OverrideDrops(this, {
              drops: [
                {
                  item: "Coal",
                  quantity: 6,
                  table: [
                    [
                      2,
                      20
                    ],
                    [
                      3,
                      30
                    ],
                    [
                      4,
                      30
                    ],
                    [
                      5,
                      10
                    ]
                  ]
                }
              ]
            });
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The StoneRock recipe list constructor by id */
    export const _37 = StoneRock;


    /**The block class for BlastFurnace constructor */
    export class BlastFurnace extends Block {
        public readonly id: number = 46;
        public readonly voxel: string = `BlastFurnace`;
        public readonly name: string = `Blast Furnace`;
        public readonly systemName: string = `BlastFurnace`;
        public readonly description: string = ``;
        public readonly health: number = 60;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The BlastFurnace recipe list constructor by id */
    export const _46 = BlastFurnace;


    /**The block class for Campfire constructor */
    export class Campfire extends Block {
        public readonly id: number = 47;
        public readonly voxel: string = `Campfire`;
        public readonly name: string = `Campfire`;
        public readonly systemName: string = `Campfire`;
        public readonly description: string = ``;
        public readonly health: number = 60;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The Campfire recipe list constructor by id */
    export const _47 = Campfire;


    /**The block class for Furnace constructor */
    export class Furnace extends Block {
        public readonly id: number = 48;
        public readonly voxel: string = `Furnace`;
        public readonly name: string = `Furnace`;
        public readonly systemName: string = `Furnace`;
        public readonly description: string = ``;
        public readonly health: number = 60;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The Furnace recipe list constructor by id */
    export const _48 = Furnace;


    /**The block class for Grass constructor */
    export class Grass extends Block {
        public readonly id: number = 50;
        public readonly voxel: string = `Grass`;
        public readonly name: string = `Grass`;
        public readonly systemName: string = `Grass`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Shovel];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.Grass(this, {
              top: "GrassTop"
            });
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The Grass recipe list constructor by id */
    export const _50 = Grass;


    /**The block class for Gravel constructor */
    export class Gravel extends Block {
        public readonly id: number = 51;
        public readonly voxel: string = `Gravel`;
        public readonly name: string = `Gravel`;
        public readonly systemName: string = `Gravel`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Shovel];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The Gravel recipe list constructor by id */
    export const _51 = Gravel;


    /**The block class for Sand constructor */
    export class Sand extends Block {
        public readonly id: number = 52;
        public readonly voxel: string = `Sand`;
        public readonly name: string = `Sand`;
        public readonly systemName: string = `Sand`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Shovel];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The Sand recipe list constructor by id */
    export const _52 = Sand;


    /**The block class for Glass constructor */
    export class Glass extends Block {
        public readonly id: number = 53;
        public readonly voxel: string = `Glass`;
        public readonly name: string = `Glass`;
        public readonly systemName: string = `Glass`;
        public readonly description: string = ``;
        public readonly health: number = 20;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The Glass recipe list constructor by id */
    export const _53 = Glass;


    /**The block class for GlassPane constructor */
    export class GlassPane extends Block {
        public readonly id: number = 54;
        public readonly voxel: string = `GlassPane`;
        public readonly name: string = `Glass Pane`;
        public readonly systemName: string = `GlassPane`;
        public readonly description: string = ``;
        public readonly health: number = 10;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The GlassPane recipe list constructor by id */
    export const _54 = GlassPane;


    /**The block class for Bedrock constructor */
    export class Bedrock extends Block {
        public readonly id: number = 55;
        public readonly voxel: string = `Bedrock`;
        public readonly name: string = `Bedrock`;
        public readonly systemName: string = `Bedrock`;
        public readonly description: string = ``;
        public readonly health: number = 0;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.OverrideDrops(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The Bedrock recipe list constructor by id */
    export const _55 = Bedrock;


    /**The block class for GrassTop constructor */
    export class GrassTop extends Block {
        public readonly id: number = 56;
        public readonly voxel: string = `GrassTop`;
        public readonly name: string = `Grass Top`;
        public readonly systemName: string = `GrassTop`;
        public readonly description: string = ``;
        public readonly health: number = 0;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.OverrideDrops(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The GrassTop recipe list constructor by id */
    export const _56 = GrassTop;


    /**The block class for SoilTop constructor */
    export class SoilTop extends Block {
        public readonly id: number = 57;
        public readonly voxel: string = `SoilTop`;
        public readonly name: string = `Soil Top`;
        public readonly systemName: string = `SoilTop`;
        public readonly description: string = ``;
        public readonly health: number = 0;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.OverrideDrops(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The SoilTop recipe list constructor by id */
    export const _57 = SoilTop;


    /**The block class for WateredSoilTop constructor */
    export class WateredSoilTop extends Block {
        public readonly id: number = 58;
        public readonly voxel: string = `WateredSoilTop`;
        public readonly name: string = `Watered Soil Top`;
        public readonly systemName: string = `WateredSoilTop`;
        public readonly description: string = ``;
        public readonly health: number = 0;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.OverrideDrops(this, {});
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The WateredSoilTop recipe list constructor by id */
    export const _58 = WateredSoilTop;


    /**The block class for OakPlank constructor */
    export class OakPlank extends Block {
        public readonly id: number = 60;
        public readonly voxel: string = `OakPlank`;
        public readonly name: string = `Oak Plank`;
        public readonly systemName: string = `OakPlank`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Axe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The OakPlank recipe list constructor by id */
    export const _60 = OakPlank;


    /**The block class for OakPlankSlab constructor */
    export class OakPlankSlab extends Block {
        public readonly id: number = 61;
        public readonly voxel: string = `OakPlankSlab`;
        public readonly name: string = `Oak Plank Slab`;
        public readonly systemName: string = `OakPlankSlab`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = true;
        public readonly canPlaceOnSide: boolean = true;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Axe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The OakPlankSlab recipe list constructor by id */
    export const _61 = OakPlankSlab;


    /**The block class for OakPlankStair constructor */
    export class OakPlankStair extends Block {
        public readonly id: number = 62;
        public readonly voxel: string = `OakPlankStair`;
        public readonly name: string = `Oak Plank Stair`;
        public readonly systemName: string = `OakPlankStair`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = true;
        public readonly canPlaceOnSide: boolean = true;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Axe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The OakPlankStair recipe list constructor by id */
    export const _62 = OakPlankStair;


    /**The block class for OakWood constructor */
    export class OakWood extends Block {
        public readonly id: number = 63;
        public readonly voxel: string = `OakWood`;
        public readonly name: string = `Oak Wood`;
        public readonly systemName: string = `OakWood`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = true;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Axe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The OakWood recipe list constructor by id */
    export const _63 = OakWood;


    /**The block class for CoalBlock constructor */
    export class CoalBlock extends Block {
        public readonly id: number = 64;
        public readonly voxel: string = `CoalBlock`;
        public readonly name: string = `Coal Block`;
        public readonly systemName: string = `CoalBlock`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The CoalBlock recipe list constructor by id */
    export const _64 = CoalBlock;


    /**The block class for IronBlock constructor */
    export class IronBlock extends Block {
        public readonly id: number = 65;
        public readonly voxel: string = `IronBlock`;
        public readonly name: string = `Iron Block`;
        public readonly systemName: string = `IronBlock`;
        public readonly description: string = ``;
        public readonly health: number = 60;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The IronBlock recipe list constructor by id */
    export const _65 = IronBlock;


    /**The block class for CarvedStone constructor */
    export class CarvedStone extends Block {
        public readonly id: number = 66;
        public readonly voxel: string = `CarvedStone`;
        public readonly name: string = `Carved Stone`;
        public readonly systemName: string = `CarvedStone`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The CarvedStone recipe list constructor by id */
    export const _66 = CarvedStone;


    /**The block class for MossyStoneBrick constructor */
    export class MossyStoneBrick extends Block {
        public readonly id: number = 67;
        public readonly voxel: string = `MossyStoneBrick`;
        public readonly name: string = `Mossy Stone Brick`;
        public readonly systemName: string = `MossyStoneBrick`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The MossyStoneBrick recipe list constructor by id */
    export const _67 = MossyStoneBrick;


    /**The block class for SmoothStone constructor */
    export class SmoothStone extends Block {
        public readonly id: number = 68;
        public readonly voxel: string = `SmoothStone`;
        public readonly name: string = `Smooth Stone`;
        public readonly systemName: string = `SmoothStone`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The SmoothStone recipe list constructor by id */
    export const _68 = SmoothStone;


    /**The block class for Stone constructor */
    export class Stone extends Block {
        public readonly id: number = 69;
        public readonly voxel: string = `Stone`;
        public readonly name: string = `Stone`;
        public readonly systemName: string = `Stone`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The Stone recipe list constructor by id */
    export const _69 = Stone;


    /**The block class for StoneBrick constructor */
    export class StoneBrick extends Block {
        public readonly id: number = 70;
        public readonly voxel: string = `StoneBrick`;
        public readonly name: string = `Stone Brick`;
        public readonly systemName: string = `StoneBrick`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The StoneBrick recipe list constructor by id */
    export const _70 = StoneBrick;


    /**The block class for StoneBrickSlab constructor */
    export class StoneBrickSlab extends Block {
        public readonly id: number = 71;
        public readonly voxel: string = `StoneBrickSlab`;
        public readonly name: string = `Stone Brick Slab`;
        public readonly systemName: string = `StoneBrickSlab`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = true;
        public readonly canPlaceOnSide: boolean = true;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The StoneBrickSlab recipe list constructor by id */
    export const _71 = StoneBrickSlab;


    /**The block class for StoneBrickStair constructor */
    export class StoneBrickStair extends Block {
        public readonly id: number = 72;
        public readonly voxel: string = `StoneBrickStair`;
        public readonly name: string = `Stone Brick Stair`;
        public readonly systemName: string = `StoneBrickStair`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = true;
        public readonly canPlaceOnSide: boolean = true;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The StoneBrickStair recipe list constructor by id */
    export const _72 = StoneBrickStair;


    /**The block class for StoneTiles constructor */
    export class StoneTiles extends Block {
        public readonly id: number = 73;
        public readonly voxel: string = `StoneTiles`;
        public readonly name: string = `Stone Tiles`;
        public readonly systemName: string = `StoneTiles`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = true;
        public readonly isSupport: boolean = true;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Pickaxe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The StoneTiles recipe list constructor by id */
    export const _73 = StoneTiles;


    /**The block class for OakSapling constructor */
    export class OakSapling extends Block {
        public readonly id: number = 74;
        public readonly voxel: string = `OakSapling`;
        public readonly name: string = `Oak Sapling`;
        public readonly systemName: string = `OakSapling`;
        public readonly description: string = ``;
        public readonly health: number = 40;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Axe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {
              blocks: [
                "Grass"
              ]
            });
            BlockModifiers.Crop(this, {
              stages: [
                {
                  time: 300,
                  child: ""
                }
              ],
              grown: "OakTree"
            });
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The OakSapling recipe list constructor by id */
    export const _74 = OakSapling;


    /**The block class for OakTree constructor */
    export class OakTree extends Block {
        public readonly id: number = 76;
        public readonly voxel: string = `OakTree`;
        public readonly name: string = `Oak Tree`;
        public readonly systemName: string = `OakTree`;
        public readonly description: string = ``;
        public readonly health: number = 80;
        public readonly canRotate: boolean = true;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [ToolTypes.Axe];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {
              blocks: [
                "Grass"
              ]
            });
            BlockModifiers.OverrideDrops(this, {
              drops: [
                {
                  item: "OakSapling",
                  quantity: 1,
                  table: [
                    [
                      1,
                      1
                    ]
                  ]
                },
                {
                  item: "OakWood",
                  quantity: 4,
                  table: [
                    [
                      1,
                      20
                    ],
                    [
                      2,
                      30
                    ],
                    [
                      3,
                      30
                    ],
                    [
                      4,
                      10
                    ]
                  ]
                }
              ]
            });
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The OakTree recipe list constructor by id */
    export const _76 = OakTree;


    /**The block class for GrownWheat constructor */
    export class GrownWheat extends Block {
        public readonly id: number = 77;
        public readonly voxel: string = `GrownWheat`;
        public readonly name: string = `Grown Wheat`;
        public readonly systemName: string = `GrownWheat`;
        public readonly description: string = ``;
        public readonly health: number = 0;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {
              blocks: [
                "Soil"
              ]
            });
            BlockModifiers.OverrideDrops(this, {
              drops: [
                {
                  item: "WheatSeeds",
                  quantity: 1,
                  table: [
                    [
                      1,
                      10
                    ]
                  ]
                },
                {
                  item: "Wheat",
                  quantity: 2,
                  table: [
                    [
                      1,
                      30
                    ],
                    [
                      2,
                      10
                    ]
                  ]
                }
              ]
            });
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The GrownWheat recipe list constructor by id */
    export const _77 = GrownWheat;


    /**The block class for WheatSeeds constructor */
    export class WheatSeeds extends Block {
        public readonly id: number = 79;
        public readonly voxel: string = `WheatCrop`;
        public readonly name: string = `Wheat Seeds`;
        public readonly systemName: string = `WheatSeeds`;
        public readonly description: string = ``;
        public readonly health: number = 0;
        public readonly canRotate: boolean = false;
        public readonly canPlaceUpsideDown: boolean = false;
        public readonly canPlaceOnSide: boolean = false;
        public readonly isSolid: boolean = false;
        public readonly isSupport: boolean = false;
        public readonly tools: Constructor<ToolType>[] = [];
        public readonly prefab: GameObject | undefined = undefined;

        public constructor() {
            super();
            BlockModifiers.RequireSupport(this, {
              blocks: [
                "Soil"
              ]
            });
            BlockModifiers.Crop(this, {
              stages: [
                {
                  time: 120,
                  child: "0"
                },
                {
                  time: 120,
                  child: "1"
                },
                {
                  time: 120,
                  child: "2"
                }
              ],
              grown: "GrownWheat"
            });
            this.prefab = this.GetPrefab(this.voxel);
        }
    }
    /**The WheatSeeds recipe list constructor by id */
    export const _79 = WheatSeeds;

    /**All block types */
    export type All = HubPortal | PlayerZonePortal | Anvil | BasicWorkbench | IndustrialWorkbench | StarterWorkbench | Workbench | Conveyor | ConveyorLeft | ConveyorMerger | ConveyorRampDown | ConveyorRampUp | ConveyorRandomizer | ConveyorRight | ConveyorSplitter | ConveyorSplitterFiltered | Smelter | CoalRock | IronRock | StoneRock | BlastFurnace | Campfire | Furnace | Grass | Gravel | Sand | Glass | GlassPane | Bedrock | GrassTop | SoilTop | WateredSoilTop | OakPlank | OakPlankSlab | OakPlankStair | OakWood | CoalBlock | IronBlock | CarvedStone | MossyStoneBrick | SmoothStone | Stone | StoneBrick | StoneBrickSlab | StoneBrickStair | StoneTiles | OakSapling | OakTree | GrownWheat | WheatSeeds;
    
    /**Maps constructors to blocks */
    export const All = new Map<Constructor<All>, All>();

    /**Keys of ids */
    export type IdKeys<N extends number> = Extract<keyof typeof Blocks, `_${N}`>;

    /**Gets a item from its constructor */
    export function FromConstructor<C extends Constructor<All>, I extends InstanceType<C>>(cons: C): I {
        let item = All.get(cons);
        if (!item) {
            item = new cons();
            All.set(cons, item);
        }
        return item as I;
    }

    /**Gets a block from its constructor */
    export function FromID<N extends number, K extends IdKeys<N>, I extends InstanceType<(typeof Blocks)[K]>>(id: N): I | undefined {
        const cons = Blocks[`_${id}` as K];
        if (!cons) return undefined;
        return FromConstructor(cons) as I;
    }

    /**Gets a id from its constructor */
    export function GetID<I extends All, C extends Constructor<I>>(cons: C): number {
        const instance = FromConstructor(cons);
        return instance.id;
    }

    /**Gets a block from its voxel name */
    export function GetFromVoxel(voxel: string): Block {
        if (voxel === FromConstructor(HubPortal).voxel) return FromConstructor(HubPortal);
        if (voxel === FromConstructor(PlayerZonePortal).voxel) return FromConstructor(PlayerZonePortal);
        if (voxel === FromConstructor(Anvil).voxel) return FromConstructor(Anvil);
        if (voxel === FromConstructor(BasicWorkbench).voxel) return FromConstructor(BasicWorkbench);
        if (voxel === FromConstructor(IndustrialWorkbench).voxel) return FromConstructor(IndustrialWorkbench);
        if (voxel === FromConstructor(StarterWorkbench).voxel) return FromConstructor(StarterWorkbench);
        if (voxel === FromConstructor(Workbench).voxel) return FromConstructor(Workbench);
        if (voxel === FromConstructor(Conveyor).voxel) return FromConstructor(Conveyor);
        if (voxel === FromConstructor(ConveyorLeft).voxel) return FromConstructor(ConveyorLeft);
        if (voxel === FromConstructor(ConveyorMerger).voxel) return FromConstructor(ConveyorMerger);
        if (voxel === FromConstructor(ConveyorRampDown).voxel) return FromConstructor(ConveyorRampDown);
        if (voxel === FromConstructor(ConveyorRampUp).voxel) return FromConstructor(ConveyorRampUp);
        if (voxel === FromConstructor(ConveyorRandomizer).voxel) return FromConstructor(ConveyorRandomizer);
        if (voxel === FromConstructor(ConveyorRight).voxel) return FromConstructor(ConveyorRight);
        if (voxel === FromConstructor(ConveyorSplitter).voxel) return FromConstructor(ConveyorSplitter);
        if (voxel === FromConstructor(ConveyorSplitterFiltered).voxel) return FromConstructor(ConveyorSplitterFiltered);
        if (voxel === FromConstructor(Smelter).voxel) return FromConstructor(Smelter);
        if (voxel === FromConstructor(CoalRock).voxel) return FromConstructor(CoalRock);
        if (voxel === FromConstructor(IronRock).voxel) return FromConstructor(IronRock);
        if (voxel === FromConstructor(StoneRock).voxel) return FromConstructor(StoneRock);
        if (voxel === FromConstructor(BlastFurnace).voxel) return FromConstructor(BlastFurnace);
        if (voxel === FromConstructor(Campfire).voxel) return FromConstructor(Campfire);
        if (voxel === FromConstructor(Furnace).voxel) return FromConstructor(Furnace);
        if (voxel === FromConstructor(Grass).voxel) return FromConstructor(Grass);
        if (voxel === FromConstructor(Gravel).voxel) return FromConstructor(Gravel);
        if (voxel === FromConstructor(Sand).voxel) return FromConstructor(Sand);
        if (voxel === FromConstructor(Glass).voxel) return FromConstructor(Glass);
        if (voxel === FromConstructor(GlassPane).voxel) return FromConstructor(GlassPane);
        if (voxel === FromConstructor(Bedrock).voxel) return FromConstructor(Bedrock);
        if (voxel === FromConstructor(GrassTop).voxel) return FromConstructor(GrassTop);
        if (voxel === FromConstructor(SoilTop).voxel) return FromConstructor(SoilTop);
        if (voxel === FromConstructor(WateredSoilTop).voxel) return FromConstructor(WateredSoilTop);
        if (voxel === FromConstructor(OakPlank).voxel) return FromConstructor(OakPlank);
        if (voxel === FromConstructor(OakPlankSlab).voxel) return FromConstructor(OakPlankSlab);
        if (voxel === FromConstructor(OakPlankStair).voxel) return FromConstructor(OakPlankStair);
        if (voxel === FromConstructor(OakWood).voxel) return FromConstructor(OakWood);
        if (voxel === FromConstructor(CoalBlock).voxel) return FromConstructor(CoalBlock);
        if (voxel === FromConstructor(IronBlock).voxel) return FromConstructor(IronBlock);
        if (voxel === FromConstructor(CarvedStone).voxel) return FromConstructor(CarvedStone);
        if (voxel === FromConstructor(MossyStoneBrick).voxel) return FromConstructor(MossyStoneBrick);
        if (voxel === FromConstructor(SmoothStone).voxel) return FromConstructor(SmoothStone);
        if (voxel === FromConstructor(Stone).voxel) return FromConstructor(Stone);
        if (voxel === FromConstructor(StoneBrick).voxel) return FromConstructor(StoneBrick);
        if (voxel === FromConstructor(StoneBrickSlab).voxel) return FromConstructor(StoneBrickSlab);
        if (voxel === FromConstructor(StoneBrickStair).voxel) return FromConstructor(StoneBrickStair);
        if (voxel === FromConstructor(StoneTiles).voxel) return FromConstructor(StoneTiles);
        if (voxel === FromConstructor(OakSapling).voxel) return FromConstructor(OakSapling);
        if (voxel === FromConstructor(OakTree).voxel) return FromConstructor(OakTree);
        if (voxel === FromConstructor(GrownWheat).voxel) return FromConstructor(GrownWheat);
        if (voxel === FromConstructor(WheatSeeds).voxel) return FromConstructor(WheatSeeds);
        throw "Invalid voxel name";
    }

    /**Gets a block from its system name */
    export function GetFromSystemName(systemName: string): Block | undefined {
        const cons = Blocks[`${systemName}` as keyof typeof Blocks];
        if (!cons) return undefined;
        return FromConstructor(cons as Constructor<Block>);
    }
}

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