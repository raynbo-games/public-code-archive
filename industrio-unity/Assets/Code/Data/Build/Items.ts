import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { Asset } from "@Easy/Core/Shared/Asset";
import { Item } from "Code/Data/Classes/Item";
import { ItemTag } from "Code/Data/Classes/ItemTag";
import { ItemTags } from "Code/Data/Build/ItemTags";

/**A generated namespace for all items in the game */
export namespace Items {

    /**Item class for HubPortal constructor */
    export class HubPortal extends Item {
        public readonly id: number = 1;
        public readonly name: string = `Hub Portal`;
        public readonly systemName: string = `HubPortal`;
        public readonly description: string = `Teleports players to the hub`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Unbreakable, ItemTags.Unobtainable, ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/HubPortalIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/HubPortalTool.prefab`);
            }
        }
    }
    /**The HubPortal recipe list constructor by id */
    export const _1 = HubPortal;

    /**Item class for PlayerZonePortal constructor */
    export class PlayerZonePortal extends Item {
        public readonly id: number = 6;
        public readonly name: string = `Player Zone Portal`;
        public readonly systemName: string = `PlayerZonePortal`;
        public readonly description: string = `Teleports players to there zone`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Unbreakable, ItemTags.Unobtainable, ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/PlayerZonePortalIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/PlayerZonePortalTool.prefab`);
            }
        }
    }
    /**The PlayerZonePortal recipe list constructor by id */
    export const _6 = PlayerZonePortal;

    /**Item class for Anvil constructor */
    export class Anvil extends Item {
        public readonly id: number = 8;
        public readonly name: string = `Anvil`;
        public readonly systemName: string = `Anvil`;
        public readonly description: string = `Used to craft tools and weapons`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/AnvilIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/AnvilTool.prefab`);
            }
        }
    }
    /**The Anvil recipe list constructor by id */
    export const _8 = Anvil;

    /**Item class for BasicWorkbench constructor */
    export class BasicWorkbench extends Item {
        public readonly id: number = 11;
        public readonly name: string = `Basic Workbench`;
        public readonly systemName: string = `BasicWorkbench`;
        public readonly description: string = `Used to craft basic recipes`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/BasicWorkbenchIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/BasicWorkbenchTool.prefab`);
            }
        }
    }
    /**The BasicWorkbench recipe list constructor by id */
    export const _11 = BasicWorkbench;

    /**Item class for IndustrialWorkbench constructor */
    export class IndustrialWorkbench extends Item {
        public readonly id: number = 12;
        public readonly name: string = `Industrial Workbench`;
        public readonly systemName: string = `IndustrialWorkbench`;
        public readonly description: string = `Used to craft industrial grade recipes`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/IndustrialWorkbenchIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/IndustrialWorkbenchTool.prefab`);
            }
        }
    }
    /**The IndustrialWorkbench recipe list constructor by id */
    export const _12 = IndustrialWorkbench;

    /**Item class for StarterWorkbench constructor */
    export class StarterWorkbench extends Item {
        public readonly id: number = 13;
        public readonly name: string = `Starter Workbench`;
        public readonly systemName: string = `StarterWorkbench`;
        public readonly description: string = `Used to craft initial recipes to get started`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.StarterItem, ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/StarterWorkbenchIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/StarterWorkbenchTool.prefab`);
            }
        }
    }
    /**The StarterWorkbench recipe list constructor by id */
    export const _13 = StarterWorkbench;

    /**Item class for Workbench constructor */
    export class Workbench extends Item {
        public readonly id: number = 15;
        public readonly name: string = `Workbench`;
        public readonly systemName: string = `Workbench`;
        public readonly description: string = `Used to craft recipes`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/WorkbenchIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/WorkbenchTool.prefab`);
            }
        }
    }
    /**The Workbench recipe list constructor by id */
    export const _15 = Workbench;

    /**Item class for Conveyor constructor */
    export class Conveyor extends Item {
        public readonly id: number = 16;
        public readonly name: string = `Conveyor`;
        public readonly systemName: string = `Conveyor`;
        public readonly description: string = `A basic conveyor`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/ConveyorIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/ConveyorTool.prefab`);
            }
        }
    }
    /**The Conveyor recipe list constructor by id */
    export const _16 = Conveyor;

    /**Item class for ConveyorLeft constructor */
    export class ConveyorLeft extends Item {
        public readonly id: number = 17;
        public readonly name: string = `Conveyor Left`;
        public readonly systemName: string = `ConveyorLeft`;
        public readonly description: string = `A basic conveyor that turns left`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/ConveyorLeftIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/ConveyorLeftTool.prefab`);
            }
        }
    }
    /**The ConveyorLeft recipe list constructor by id */
    export const _17 = ConveyorLeft;

    /**Item class for ConveyorMerger constructor */
    export class ConveyorMerger extends Item {
        public readonly id: number = 18;
        public readonly name: string = `Conveyor Merger`;
        public readonly systemName: string = `ConveyorMerger`;
        public readonly description: string = `A conveyor that merges two belts into one`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/ConveyorMergerIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/ConveyorMergerTool.prefab`);
            }
        }
    }
    /**The ConveyorMerger recipe list constructor by id */
    export const _18 = ConveyorMerger;

    /**Item class for ConveyorRampDown constructor */
    export class ConveyorRampDown extends Item {
        public readonly id: number = 19;
        public readonly name: string = `Conveyor Ramp Down`;
        public readonly systemName: string = `ConveyorRampDown`;
        public readonly description: string = `A basic conveyor that moves items down`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/ConveyorRampDownIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/ConveyorRampDownTool.prefab`);
            }
        }
    }
    /**The ConveyorRampDown recipe list constructor by id */
    export const _19 = ConveyorRampDown;

    /**Item class for ConveyorRampUp constructor */
    export class ConveyorRampUp extends Item {
        public readonly id: number = 20;
        public readonly name: string = `Conveyor Ramp Up`;
        public readonly systemName: string = `ConveyorRampUp`;
        public readonly description: string = `A basic conveyor that moves items up`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/ConveyorRampUpIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/ConveyorRampUpTool.prefab`);
            }
        }
    }
    /**The ConveyorRampUp recipe list constructor by id */
    export const _20 = ConveyorRampUp;

    /**Item class for ConveyorRandomizer constructor */
    export class ConveyorRandomizer extends Item {
        public readonly id: number = 21;
        public readonly name: string = `Conveyor Randomizer`;
        public readonly systemName: string = `ConveyorRandomizer`;
        public readonly description: string = `A conveyor that splits items randomly`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/ConveyorRandomizerIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/ConveyorRandomizerTool.prefab`);
            }
        }
    }
    /**The ConveyorRandomizer recipe list constructor by id */
    export const _21 = ConveyorRandomizer;

    /**Item class for ConveyorRight constructor */
    export class ConveyorRight extends Item {
        public readonly id: number = 22;
        public readonly name: string = `Conveyor Right`;
        public readonly systemName: string = `ConveyorRight`;
        public readonly description: string = `A basic conveyor that turns right`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/ConveyorRightIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/ConveyorRightTool.prefab`);
            }
        }
    }
    /**The ConveyorRight recipe list constructor by id */
    export const _22 = ConveyorRight;

    /**Item class for ConveyorSplitter constructor */
    export class ConveyorSplitter extends Item {
        public readonly id: number = 23;
        public readonly name: string = `Conveyor Splitter`;
        public readonly systemName: string = `ConveyorSplitter`;
        public readonly description: string = `A conveyor that splits items evenly`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/ConveyorSplitterIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/ConveyorSplitterTool.prefab`);
            }
        }
    }
    /**The ConveyorSplitter recipe list constructor by id */
    export const _23 = ConveyorSplitter;

    /**Item class for ConveyorSplitterFiltered constructor */
    export class ConveyorSplitterFiltered extends Item {
        public readonly id: number = 24;
        public readonly name: string = `Conveyor Splitter Filtered`;
        public readonly systemName: string = `ConveyorSplitterFiltered`;
        public readonly description: string = `A conveyor that redirects filtered items to the left or the right`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/ConveyorSplitterFilteredIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/ConveyorSplitterFilteredTool.prefab`);
            }
        }
    }
    /**The ConveyorSplitterFiltered recipe list constructor by id */
    export const _24 = ConveyorSplitterFiltered;

    /**Item class for Smelter constructor */
    export class Smelter extends Item {
        public readonly id: number = 25;
        public readonly name: string = `Smelter`;
        public readonly systemName: string = `Smelter`;
        public readonly description: string = `A machine that consumes fuel to smelt items with automated i/o`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/SmelterIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/SmelterTool.prefab`);
            }
        }
    }
    /**The Smelter recipe list constructor by id */
    export const _25 = Smelter;

    /**Item class for BlueStickyGear constructor */
    export class BlueStickyGear extends Item {
        public readonly id: number = 26;
        public readonly name: string = `Blue Sticky Gear`;
        public readonly systemName: string = `BlueStickyGear`;
        public readonly description: string = `An super rare gear that is found from repairing damaged machine parts`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/BlueStickyGearIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/BlueStickyGearTool.prefab`);
            }
        }
    }
    /**The BlueStickyGear recipe list constructor by id */
    export const _26 = BlueStickyGear;

    /**Item class for Coal constructor */
    export class Coal extends Item {
        public readonly id: number = 27;
        public readonly name: string = `Coal`;
        public readonly systemName: string = `Coal`;
        public readonly description: string = `A basic fuel source for many machines`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/CoalIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/CoalTool.prefab`);
            }
        }
    }
    /**The Coal recipe list constructor by id */
    export const _27 = Coal;

    /**Item class for CrystallizedIron constructor */
    export class CrystallizedIron extends Item {
        public readonly id: number = 28;
        public readonly name: string = `Crystallized Iron`;
        public readonly systemName: string = `CrystallizedIron`;
        public readonly description: string = `A rare drop from iron rocks that is composed of ultra pure iron`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/CrystallizedIronIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/CrystallizedIronTool.prefab`);
            }
        }
    }
    /**The CrystallizedIron recipe list constructor by id */
    export const _28 = CrystallizedIron;

    /**Item class for GreenStickyGear constructor */
    export class GreenStickyGear extends Item {
        public readonly id: number = 29;
        public readonly name: string = `Green Sticky Gear`;
        public readonly systemName: string = `GreenStickyGear`;
        public readonly description: string = `An rare gear that is found from repairing damaged machine parts`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/GreenStickyGearIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/GreenStickyGearTool.prefab`);
            }
        }
    }
    /**The GreenStickyGear recipe list constructor by id */
    export const _29 = GreenStickyGear;

    /**Item class for IronIngot constructor */
    export class IronIngot extends Item {
        public readonly id: number = 30;
        public readonly name: string = `Iron Ingot`;
        public readonly systemName: string = `IronIngot`;
        public readonly description: string = `The most basic ingot... now make steel with it`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/IronIngotIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/IronIngotTool.prefab`);
            }
        }
    }
    /**The IronIngot recipe list constructor by id */
    export const _30 = IronIngot;

    /**Item class for IronOre constructor */
    export class IronOre extends Item {
        public readonly id: number = 31;
        public readonly name: string = `Iron Ore`;
        public readonly systemName: string = `IronOre`;
        public readonly description: string = `Raw iron that can be smelted into ingots`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/IronOreIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/IronOreTool.prefab`);
            }
        }
    }
    /**The IronOre recipe list constructor by id */
    export const _31 = IronOre;

    /**Item class for IronRod constructor */
    export class IronRod extends Item {
        public readonly id: number = 32;
        public readonly name: string = `Iron Rod`;
        public readonly systemName: string = `IronRod`;
        public readonly description: string = `A rod of compressed iron`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/IronRodIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/IronRodTool.prefab`);
            }
        }
    }
    /**The IronRod recipe list constructor by id */
    export const _32 = IronRod;

    /**Item class for PinkStickyGear constructor */
    export class PinkStickyGear extends Item {
        public readonly id: number = 33;
        public readonly name: string = `Pink Sticky Gear`;
        public readonly systemName: string = `PinkStickyGear`;
        public readonly description: string = `An ultra rare gear that is found from repairing damaged machine parts`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/PinkStickyGearIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/PinkStickyGearTool.prefab`);
            }
        }
    }
    /**The PinkStickyGear recipe list constructor by id */
    export const _33 = PinkStickyGear;

    /**Item class for SteelRod constructor */
    export class SteelRod extends Item {
        public readonly id: number = 34;
        public readonly name: string = `Steel Rod`;
        public readonly systemName: string = `SteelRod`;
        public readonly description: string = `A rod of compressed steel`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/SteelRodIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/SteelRodTool.prefab`);
            }
        }
    }
    /**The SteelRod recipe list constructor by id */
    export const _34 = SteelRod;

    /**Item class for CoalRock constructor */
    export class CoalRock extends Item {
        public readonly id: number = 35;
        public readonly name: string = `Coal Rock`;
        public readonly systemName: string = `CoalRock`;
        public readonly description: string = `A rock containing coal`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Unobtainable, ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/CoalRockIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/CoalRockTool.prefab`);
            }
        }
    }
    /**The CoalRock recipe list constructor by id */
    export const _35 = CoalRock;

    /**Item class for IronRock constructor */
    export class IronRock extends Item {
        public readonly id: number = 36;
        public readonly name: string = `Iron Rock`;
        public readonly systemName: string = `IronRock`;
        public readonly description: string = `A rock containing iron ore`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Unobtainable, ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/IronRockIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/IronRockTool.prefab`);
            }
        }
    }
    /**The IronRock recipe list constructor by id */
    export const _36 = IronRock;

    /**Item class for StoneRock constructor */
    export class StoneRock extends Item {
        public readonly id: number = 37;
        public readonly name: string = `Stone Rock`;
        public readonly systemName: string = `StoneRock`;
        public readonly description: string = `A rock containing stone`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Unobtainable, ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/StoneRockIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/StoneRockTool.prefab`);
            }
        }
    }
    /**The StoneRock recipe list constructor by id */
    export const _37 = StoneRock;

    /**Item class for GodBreaker constructor */
    export class GodBreaker extends Item {
        public readonly id: number = 40;
        public readonly name: string = `God Breaker`;
        public readonly systemName: string = `GodBreaker`;
        public readonly description: string = `I hear it can even break gods`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Unobtainable, ItemTags.Limited, ItemTags.Tool];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/GodBreakerIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/GodBreakerTool.prefab`);
            }
        }
    }
    /**The GodBreaker recipe list constructor by id */
    export const _40 = GodBreaker;

    /**Item class for Plow constructor */
    export class Plow extends Item {
        public readonly id: number = 43;
        public readonly name: string = `Plow`;
        public readonly systemName: string = `Plow`;
        public readonly description: string = ``;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Tool, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/PlowIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/PlowTool.prefab`);
            }
        }
    }
    /**The Plow recipe list constructor by id */
    export const _43 = Plow;

    /**Item class for WateringCan constructor */
    export class WateringCan extends Item {
        public readonly id: number = 45;
        public readonly name: string = `Watering Can`;
        public readonly systemName: string = `WateringCan`;
        public readonly description: string = `Use on soil to water crops and make them grow 1.5x faster!`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Tool, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/WateringCanIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/WateringCanTool.prefab`);
            }
        }
    }
    /**The WateringCan recipe list constructor by id */
    export const _45 = WateringCan;

    /**Item class for BlastFurnace constructor */
    export class BlastFurnace extends Item {
        public readonly id: number = 46;
        public readonly name: string = `Blast Furnace`;
        public readonly systemName: string = `BlastFurnace`;
        public readonly description: string = `Used to cook food and smelt ores`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/BlastFurnaceIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/BlastFurnaceTool.prefab`);
            }
        }
    }
    /**The BlastFurnace recipe list constructor by id */
    export const _46 = BlastFurnace;

    /**Item class for Campfire constructor */
    export class Campfire extends Item {
        public readonly id: number = 47;
        public readonly name: string = `Campfire`;
        public readonly systemName: string = `Campfire`;
        public readonly description: string = `Used to cook food and smelt basic ores`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/CampfireIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/CampfireTool.prefab`);
            }
        }
    }
    /**The Campfire recipe list constructor by id */
    export const _47 = Campfire;

    /**Item class for Furnace constructor */
    export class Furnace extends Item {
        public readonly id: number = 48;
        public readonly name: string = `Furnace`;
        public readonly systemName: string = `Furnace`;
        public readonly description: string = `Used to cook food and smelt ores`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Machine, ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/FurnaceIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/FurnaceTool.prefab`);
            }
        }
    }
    /**The Furnace recipe list constructor by id */
    export const _48 = Furnace;

    /**Item class for Grass constructor */
    export class Grass extends Item {
        public readonly id: number = 50;
        public readonly name: string = `Grass`;
        public readonly systemName: string = `Grass`;
        public readonly description: string = `You should probably go touch it`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/GrassIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/GrassTool.prefab`);
            }
        }
    }
    /**The Grass recipe list constructor by id */
    export const _50 = Grass;

    /**Item class for Gravel constructor */
    export class Gravel extends Item {
        public readonly id: number = 51;
        public readonly name: string = `Gravel`;
        public readonly systemName: string = `Gravel`;
        public readonly description: string = `Crush it, placed it, step on it, stand under it, and enjoy not being crushed!`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/GravelIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/GravelTool.prefab`);
            }
        }
    }
    /**The Gravel recipe list constructor by id */
    export const _51 = Gravel;

    /**Item class for Sand constructor */
    export class Sand extends Item {
        public readonly id: number = 52;
        public readonly name: string = `Sand`;
        public readonly systemName: string = `Sand`;
        public readonly description: string = `I wonder what happens if i eat this...`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/SandIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/SandTool.prefab`);
            }
        }
    }
    /**The Sand recipe list constructor by id */
    export const _52 = Sand;

    /**Item class for Glass constructor */
    export class Glass extends Item {
        public readonly id: number = 53;
        public readonly name: string = `Glass`;
        public readonly systemName: string = `Glass`;
        public readonly description: string = `A transparent block that protects you from the elements`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/GlassIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/GlassTool.prefab`);
            }
        }
    }
    /**The Glass recipe list constructor by id */
    export const _53 = Glass;

    /**Item class for GlassPane constructor */
    export class GlassPane extends Item {
        public readonly id: number = 54;
        public readonly name: string = `Glass Pane`;
        public readonly systemName: string = `GlassPane`;
        public readonly description: string = `A sheet smelted sand`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/GlassPaneIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/GlassPaneTool.prefab`);
            }
        }
    }
    /**The GlassPane recipe list constructor by id */
    export const _54 = GlassPane;

    /**Item class for Bedrock constructor */
    export class Bedrock extends Item {
        public readonly id: number = 55;
        public readonly name: string = `Bedrock`;
        public readonly systemName: string = `Bedrock`;
        public readonly description: string = `A rock harder then rock`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Unbreakable, ItemTags.Unobtainable, ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/BedrockIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/BedrockTool.prefab`);
            }
        }
    }
    /**The Bedrock recipe list constructor by id */
    export const _55 = Bedrock;

    /**Item class for GrassTop constructor */
    export class GrassTop extends Item {
        public readonly id: number = 56;
        public readonly name: string = `Grass Top`;
        public readonly systemName: string = `GrassTop`;
        public readonly description: string = `Grass? but wheres the dirt??`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Unbreakable, ItemTags.Unobtainable, ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/GrassTopIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/GrassTopTool.prefab`);
            }
        }
    }
    /**The GrassTop recipe list constructor by id */
    export const _56 = GrassTop;

    /**Item class for SoilTop constructor */
    export class SoilTop extends Item {
        public readonly id: number = 57;
        public readonly name: string = `Soil Top`;
        public readonly systemName: string = `SoilTop`;
        public readonly description: string = `Its soil... without the soil?`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Unbreakable, ItemTags.Unobtainable, ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/SoilTopIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/SoilTopTool.prefab`);
            }
        }
    }
    /**The SoilTop recipe list constructor by id */
    export const _57 = SoilTop;

    /**Item class for WateredSoilTop constructor */
    export class WateredSoilTop extends Item {
        public readonly id: number = 58;
        public readonly name: string = `Watered Soil Top`;
        public readonly systemName: string = `WateredSoilTop`;
        public readonly description: string = `Its watered soil... without the soil? So is it just water then??`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Unbreakable, ItemTags.Unobtainable, ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/WateredSoilTopIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/WateredSoilTopTool.prefab`);
            }
        }
    }
    /**The WateredSoilTop recipe list constructor by id */
    export const _58 = WateredSoilTop;

    /**Item class for OakPlank constructor */
    export class OakPlank extends Item {
        public readonly id: number = 60;
        public readonly name: string = `Oak Plank`;
        public readonly systemName: string = `OakPlank`;
        public readonly description: string = `Oak wood that has been processed into sturdy planks`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/OakPlankIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/OakPlankTool.prefab`);
            }
        }
    }
    /**The OakPlank recipe list constructor by id */
    export const _60 = OakPlank;

    /**Item class for OakPlankSlab constructor */
    export class OakPlankSlab extends Item {
        public readonly id: number = 61;
        public readonly name: string = `Oak Plank Slab`;
        public readonly systemName: string = `OakPlankSlab`;
        public readonly description: string = `Oak wood that has been processed into sturdy planks`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/OakPlankSlabIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/OakPlankSlabTool.prefab`);
            }
        }
    }
    /**The OakPlankSlab recipe list constructor by id */
    export const _61 = OakPlankSlab;

    /**Item class for OakPlankStair constructor */
    export class OakPlankStair extends Item {
        public readonly id: number = 62;
        public readonly name: string = `Oak Plank Stair`;
        public readonly systemName: string = `OakPlankStair`;
        public readonly description: string = `Oak wood that has been processed into sturdy planks`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/OakPlankStairIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/OakPlankStairTool.prefab`);
            }
        }
    }
    /**The OakPlankStair recipe list constructor by id */
    export const _62 = OakPlankStair;

    /**Item class for OakWood constructor */
    export class OakWood extends Item {
        public readonly id: number = 63;
        public readonly name: string = `Oak Wood`;
        public readonly systemName: string = `OakWood`;
        public readonly description: string = `Oak wood stolen from the trunk of a tree`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/OakWoodIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/OakWoodTool.prefab`);
            }
        }
    }
    /**The OakWood recipe list constructor by id */
    export const _63 = OakWood;

    /**Item class for CoalBlock constructor */
    export class CoalBlock extends Item {
        public readonly id: number = 64;
        public readonly name: string = `Coal Block`;
        public readonly systemName: string = `CoalBlock`;
        public readonly description: string = `A block of solid coal`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/CoalBlockIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/CoalBlockTool.prefab`);
            }
        }
    }
    /**The CoalBlock recipe list constructor by id */
    export const _64 = CoalBlock;

    /**Item class for IronBlock constructor */
    export class IronBlock extends Item {
        public readonly id: number = 65;
        public readonly name: string = `Iron Block`;
        public readonly systemName: string = `IronBlock`;
        public readonly description: string = `A block of solid iron`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/IronBlockIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/IronBlockTool.prefab`);
            }
        }
    }
    /**The IronBlock recipe list constructor by id */
    export const _65 = IronBlock;

    /**Item class for CarvedStone constructor */
    export class CarvedStone extends Item {
        public readonly id: number = 66;
        public readonly name: string = `Carved Stone`;
        public readonly systemName: string = `CarvedStone`;
        public readonly description: string = `Stone that has been finely carved`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/CarvedStoneIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/CarvedStoneTool.prefab`);
            }
        }
    }
    /**The CarvedStone recipe list constructor by id */
    export const _66 = CarvedStone;

    /**Item class for MossyStoneBrick constructor */
    export class MossyStoneBrick extends Item {
        public readonly id: number = 67;
        public readonly name: string = `Mossy Stone Brick`;
        public readonly systemName: string = `MossyStoneBrick`;
        public readonly description: string = `Stone bricks that have been overgrown with moss`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/MossyStoneBrickIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/MossyStoneBrickTool.prefab`);
            }
        }
    }
    /**The MossyStoneBrick recipe list constructor by id */
    export const _67 = MossyStoneBrick;

    /**Item class for SmoothStone constructor */
    export class SmoothStone extends Item {
        public readonly id: number = 68;
        public readonly name: string = `Smooth Stone`;
        public readonly systemName: string = `SmoothStone`;
        public readonly description: string = `Stone that has had its surfaces smoothed`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/SmoothStoneIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/SmoothStoneTool.prefab`);
            }
        }
    }
    /**The SmoothStone recipe list constructor by id */
    export const _68 = SmoothStone;

    /**Item class for Stone constructor */
    export class Stone extends Item {
        public readonly id: number = 69;
        public readonly name: string = `Stone`;
        public readonly systemName: string = `Stone`;
        public readonly description: string = `Is this the rock!`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/StoneIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/StoneTool.prefab`);
            }
        }
    }
    /**The Stone recipe list constructor by id */
    export const _69 = Stone;

    /**Item class for StoneBrick constructor */
    export class StoneBrick extends Item {
        public readonly id: number = 70;
        public readonly name: string = `Stone Brick`;
        public readonly systemName: string = `StoneBrick`;
        public readonly description: string = `Stone that has been cut and arranged in a more sturdy structure`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/StoneBrickIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/StoneBrickTool.prefab`);
            }
        }
    }
    /**The StoneBrick recipe list constructor by id */
    export const _70 = StoneBrick;

    /**Item class for StoneBrickSlab constructor */
    export class StoneBrickSlab extends Item {
        public readonly id: number = 71;
        public readonly name: string = `Stone Brick Slab`;
        public readonly systemName: string = `StoneBrickSlab`;
        public readonly description: string = `Stone that has been cut and arranged in a more sturdy structure`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/StoneBrickSlabIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/StoneBrickSlabTool.prefab`);
            }
        }
    }
    /**The StoneBrickSlab recipe list constructor by id */
    export const _71 = StoneBrickSlab;

    /**Item class for StoneBrickStair constructor */
    export class StoneBrickStair extends Item {
        public readonly id: number = 72;
        public readonly name: string = `Stone Brick Stair`;
        public readonly systemName: string = `StoneBrickStair`;
        public readonly description: string = `Stone that has been cut and arranged in a more sturdy structure`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/StoneBrickStairIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/StoneBrickStairTool.prefab`);
            }
        }
    }
    /**The StoneBrickStair recipe list constructor by id */
    export const _72 = StoneBrickStair;

    /**Item class for StoneTiles constructor */
    export class StoneTiles extends Item {
        public readonly id: number = 73;
        public readonly name: string = `Stone Tiles`;
        public readonly systemName: string = `StoneTiles`;
        public readonly description: string = `Stone bricks that has been cut up even smaller`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/StoneTilesIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/StoneTilesTool.prefab`);
            }
        }
    }
    /**The StoneTiles recipe list constructor by id */
    export const _73 = StoneTiles;

    /**Item class for OakSapling constructor */
    export class OakSapling extends Item {
        public readonly id: number = 74;
        public readonly name: string = `Oak Sapling`;
        public readonly systemName: string = `OakSapling`;
        public readonly description: string = `Plank on grass to grow a oak tree`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Crop, ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/OakSaplingIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/OakSaplingTool.prefab`);
            }
        }
    }
    /**The OakSapling recipe list constructor by id */
    export const _74 = OakSapling;

    /**Item class for OakTree constructor */
    export class OakTree extends Item {
        public readonly id: number = 76;
        public readonly name: string = `Oak Tree`;
        public readonly systemName: string = `OakTree`;
        public readonly description: string = `An oak tree that has grown to its full potential`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Unobtainable, ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/OakTreeIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/OakTreeTool.prefab`);
            }
        }
    }
    /**The OakTree recipe list constructor by id */
    export const _76 = OakTree;

    /**Item class for GrownWheat constructor */
    export class GrownWheat extends Item {
        public readonly id: number = 77;
        public readonly name: string = `Grown Wheat`;
        public readonly systemName: string = `GrownWheat`;
        public readonly description: string = `Oh hey its ready!`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Unbreakable, ItemTags.Unobtainable, ItemTags.Harvestable, ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/GrownWheatIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/GrownWheatTool.prefab`);
            }
        }
    }
    /**The GrownWheat recipe list constructor by id */
    export const _77 = GrownWheat;

    /**Item class for Wheat constructor */
    export class Wheat extends Item {
        public readonly id: number = 78;
        public readonly name: string = `Wheat`;
        public readonly systemName: string = `Wheat`;
        public readonly description: string = `Wheat that was freshly grown from seeds`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Crop, ItemTags.Limited];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/WheatIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/WheatTool.prefab`);
            }
        }
    }
    /**The Wheat recipe list constructor by id */
    export const _78 = Wheat;

    /**Item class for WheatSeeds constructor */
    export class WheatSeeds extends Item {
        public readonly id: number = 79;
        public readonly name: string = `Wheat Seeds`;
        public readonly systemName: string = `WheatSeeds`;
        public readonly description: string = `Plant in soil to grow wheat`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Crop, ItemTags.Limited, ItemTags.Block];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/WheatSeedsIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/WheatSeedsTool.prefab`);
            }
        }
    }
    /**The WheatSeeds recipe list constructor by id */
    export const _79 = WheatSeeds;

    /**Item class for IronAxe constructor */
    export class IronAxe extends Item {
        public readonly id: number = 80;
        public readonly name: string = `Iron Axe`;
        public readonly systemName: string = `IronAxe`;
        public readonly description: string = `A good axe for chopping wood`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Tool, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/IronAxeIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/IronAxeTool.prefab`);
            }
        }
    }
    /**The IronAxe recipe list constructor by id */
    export const _80 = IronAxe;

    /**Item class for StoneAxe constructor */
    export class StoneAxe extends Item {
        public readonly id: number = 81;
        public readonly name: string = `Stone Axe`;
        public readonly systemName: string = `StoneAxe`;
        public readonly description: string = `A decent axe for chopping wood`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Tool, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/StoneAxeIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/StoneAxeTool.prefab`);
            }
        }
    }
    /**The StoneAxe recipe list constructor by id */
    export const _81 = StoneAxe;

    /**Item class for WoodAxe constructor */
    export class WoodAxe extends Item {
        public readonly id: number = 83;
        public readonly name: string = `Wood Axe`;
        public readonly systemName: string = `WoodAxe`;
        public readonly description: string = `A basic axe for chopping wood`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Tool, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/WoodAxeIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/WoodAxeTool.prefab`);
            }
        }
    }
    /**The WoodAxe recipe list constructor by id */
    export const _83 = WoodAxe;

    /**Item class for IronPickaxe constructor */
    export class IronPickaxe extends Item {
        public readonly id: number = 84;
        public readonly name: string = `Iron Pickaxe`;
        public readonly systemName: string = `IronPickaxe`;
        public readonly description: string = `A good pickaxe for breaking strong objects`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Tool, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/IronPickaxeIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/IronPickaxeTool.prefab`);
            }
        }
    }
    /**The IronPickaxe recipe list constructor by id */
    export const _84 = IronPickaxe;

    /**Item class for StonePickaxe constructor */
    export class StonePickaxe extends Item {
        public readonly id: number = 85;
        public readonly name: string = `Stone Pickaxe`;
        public readonly systemName: string = `StonePickaxe`;
        public readonly description: string = `A decent pickaxe for breaking strong objects`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Tool, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/StonePickaxeIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/StonePickaxeTool.prefab`);
            }
        }
    }
    /**The StonePickaxe recipe list constructor by id */
    export const _85 = StonePickaxe;

    /**Item class for WoodPickaxe constructor */
    export class WoodPickaxe extends Item {
        public readonly id: number = 86;
        public readonly name: string = `Wood Pickaxe`;
        public readonly systemName: string = `WoodPickaxe`;
        public readonly description: string = `A basic pickaxe for breaking strong objects`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Tool, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/WoodPickaxeIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/WoodPickaxeTool.prefab`);
            }
        }
    }
    /**The WoodPickaxe recipe list constructor by id */
    export const _86 = WoodPickaxe;

    /**Item class for IronShovel constructor */
    export class IronShovel extends Item {
        public readonly id: number = 87;
        public readonly name: string = `Iron Shovel`;
        public readonly systemName: string = `IronShovel`;
        public readonly description: string = `A good shovel for digging up grain like blocks`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Tool, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/IronShovelIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/IronShovelTool.prefab`);
            }
        }
    }
    /**The IronShovel recipe list constructor by id */
    export const _87 = IronShovel;

    /**Item class for StoneShovel constructor */
    export class StoneShovel extends Item {
        public readonly id: number = 88;
        public readonly name: string = `Stone Shovel`;
        public readonly systemName: string = `StoneShovel`;
        public readonly description: string = `A decent shovel for digging up grain like blocks`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Tool, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/StoneShovelIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/StoneShovelTool.prefab`);
            }
        }
    }
    /**The StoneShovel recipe list constructor by id */
    export const _88 = StoneShovel;

    /**Item class for WoodShovel constructor */
    export class WoodShovel extends Item {
        public readonly id: number = 89;
        public readonly name: string = `Wood Shovel`;
        public readonly systemName: string = `WoodShovel`;
        public readonly description: string = `A basic shovel for digging up grain like blocks`;
        public readonly tooltip: string = ``;
        public readonly limited?: string = `{item["limited"]}`;
        public readonly tags: Constructor<ItemTag>[] = [ItemTags.Limited, ItemTags.Tool, ItemTags.Craftable];
        public readonly icon: Texture2D | undefined = undefined;
        public readonly tool: GameObject | undefined = undefined;

        public constructor() {
            super();
            if ($CLIENT) {
                this.icon = Asset.LoadAssetIfExists(`Assets/Resources/Items/Icons/WoodShovelIcon.png`);
                this.tool = Asset.LoadAssetIfExists(`Assets/Resources/Items/Tools/WoodShovelTool.prefab`);
            }
        }
    }
    /**The WoodShovel recipe list constructor by id */
    export const _89 = WoodShovel;

    /**All item types */
    export type All = HubPortal | PlayerZonePortal | Anvil | BasicWorkbench | IndustrialWorkbench | StarterWorkbench | Workbench | Conveyor | ConveyorLeft | ConveyorMerger | ConveyorRampDown | ConveyorRampUp | ConveyorRandomizer | ConveyorRight | ConveyorSplitter | ConveyorSplitterFiltered | Smelter | BlueStickyGear | Coal | CrystallizedIron | GreenStickyGear | IronIngot | IronOre | IronRod | PinkStickyGear | SteelRod | CoalRock | IronRock | StoneRock | GodBreaker | Plow | WateringCan | BlastFurnace | Campfire | Furnace | Grass | Gravel | Sand | Glass | GlassPane | Bedrock | GrassTop | SoilTop | WateredSoilTop | OakPlank | OakPlankSlab | OakPlankStair | OakWood | CoalBlock | IronBlock | CarvedStone | MossyStoneBrick | SmoothStone | Stone | StoneBrick | StoneBrickSlab | StoneBrickStair | StoneTiles | OakSapling | OakTree | GrownWheat | Wheat | WheatSeeds | IronAxe | StoneAxe | WoodAxe | IronPickaxe | StonePickaxe | WoodPickaxe | IronShovel | StoneShovel | WoodShovel;
    
    /**Maps constructors to items */
    export const All = new Map<Constructor<All>, All>();

    /**Keys of ids */
    export type IdKeys<N extends number> = Extract<keyof typeof Items, `_${N}`>;

    /**Gets a item from its constructor */
    export function FromConstructor<C extends Constructor<All>, I extends InstanceType<C>>(cons: C): I {
        let item = All.get(cons);
        if (!item) {
            item = new cons();
            All.set(cons, item);
        }
        return item as I;
    }

    /**Gets a item from its id */
    export function FromID<N extends number, K extends IdKeys<N>, I extends InstanceType<(typeof Items)[K]>>(id: N): I | undefined {
        const cons = Items[`_${id}` as K];
        if (!cons) return undefined;
        return FromConstructor(cons) as I;
    }

    /**Gets a id from its constructor */
    export function GetID<I extends All, C extends Constructor<I>>(cons: C): number {
        const instance = FromConstructor(cons);
        return instance.id;
    }

    /**Gets a item from its system name */
    export function GetFromSystemName(systemName: string): Item | undefined {
        const cons = Items[`${systemName}` as keyof typeof Items];
        if (!cons) return undefined;
        return FromConstructor(cons as Constructor<Item>);
    }
}