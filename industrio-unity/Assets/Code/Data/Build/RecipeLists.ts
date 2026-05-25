import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { RecipeList, Recipe } from "Code/Data/Classes/Recipe";

/**A generated namespace for all recipe lists in the game */
export namespace RecipeLists {

    /**The BasicWorkbench recipe list constructor */
    export class BasicWorkbench extends RecipeList {
        public readonly id: number = 11;
        public readonly systemName: string = `BasicWorkbench`;
        public constructor() {
            super();
            this.AddRecipe({
              inputs: [
                {
                  item: "IronIngot",
                  quantity: 50
                }
              ],
              outputs: [
                {
                  item: "Anvil",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 60
                }
              ],
              outputs: [
                {
                  item: "Workbench",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "CoalBlock",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "Coal",
                  quantity: 10
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "IronBlock",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "IronIngot",
                  quantity: 10
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "Plow",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WateringCan",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 100
                },
                {
                  item: "IronIngot",
                  quantity: 50
                }
              ],
              outputs: [
                {
                  item: "BlastFurnace",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 20
                },
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "Campfire",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 20
                },
                {
                  item: "IronIngot",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "Furnace",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Glass",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "GlassPane",
                  quantity: 6
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakPlank",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "OakPlankSlab",
                  quantity: 2
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakPlank",
                  quantity: 3
                }
              ],
              outputs: [
                {
                  item: "OakPlankStair",
                  quantity: 4
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Coal",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "CoalBlock",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "IronIngot",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "IronBlock",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "SmoothStone",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "CarvedStone",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "StoneBrick",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "MossyStoneBrick",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "StoneBrick",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "StoneBrickSlab",
                  quantity: 2
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "StoneBrick",
                  quantity: 3
                }
              ],
              outputs: [
                {
                  item: "StoneBrickStair",
                  quantity: 4
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "StoneAxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WoodAxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "StonePickaxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WoodPickaxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "StoneShovel",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WoodShovel",
                  quantity: 1
                }
              ]
            });
        }
    }
    /**The BasicWorkbench recipe list constructor by id */
    export const _11 = BasicWorkbench;

    /**The Workbench recipe list constructor */
    export class Workbench extends RecipeList {
        public readonly id: number = 15;
        public readonly systemName: string = `Workbench`;
        public constructor() {
            super();
            this.AddRecipe({
              inputs: [
                {
                  item: "IronIngot",
                  quantity: 50
                }
              ],
              outputs: [
                {
                  item: "Anvil",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "SteelIngot",
                  quantity: 200
                },
                {
                  item: "OakWood",
                  quantity: 100
                }
              ],
              outputs: [
                {
                  item: "IndustrialWorkbench",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "CoalBlock",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "Coal",
                  quantity: 10
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "IronBlock",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "IronIngot",
                  quantity: 10
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "Plow",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WateringCan",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 100
                },
                {
                  item: "IronIngot",
                  quantity: 50
                }
              ],
              outputs: [
                {
                  item: "BlastFurnace",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 20
                },
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "Campfire",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 20
                },
                {
                  item: "IronIngot",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "Furnace",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Glass",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "GlassPane",
                  quantity: 6
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakPlank",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "OakPlankSlab",
                  quantity: 2
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakPlank",
                  quantity: 3
                }
              ],
              outputs: [
                {
                  item: "OakPlankStair",
                  quantity: 4
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Coal",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "CoalBlock",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "IronIngot",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "IronBlock",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "SmoothStone",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "CarvedStone",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "StoneBrick",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "MossyStoneBrick",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "StoneBrick",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "StoneBrickSlab",
                  quantity: 2
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "StoneBrick",
                  quantity: 3
                }
              ],
              outputs: [
                {
                  item: "StoneBrickStair",
                  quantity: 4
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "StoneAxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WoodAxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "StonePickaxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WoodPickaxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "StoneShovel",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WoodShovel",
                  quantity: 1
                }
              ]
            });
        }
    }
    /**The Workbench recipe list constructor by id */
    export const _15 = Workbench;

    /**The IndustrialWorkbench recipe list constructor */
    export class IndustrialWorkbench extends RecipeList {
        public readonly id: number = 12;
        public readonly systemName: string = `IndustrialWorkbench`;
        public constructor() {
            super();
            this.AddRecipe({
              inputs: [
                {
                  item: "IronIngot",
                  quantity: 50
                }
              ],
              outputs: [
                {
                  item: "Anvil",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "IronIngot",
                  quantity: 20
                },
                {
                  item: "SteelRod",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "Conveyor",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Conveyor",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "ConveyorLeft",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Conveyor",
                  quantity: 5
                },
                {
                  item: "GreenStickyGear",
                  quantity: 3
                }
              ],
              outputs: [
                {
                  item: "ConveyorMerger",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Conveyor",
                  quantity: 3
                }
              ],
              outputs: [
                {
                  item: "ConveyorRampDown",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Conveyor",
                  quantity: 3
                }
              ],
              outputs: [
                {
                  item: "ConveyorRampUp",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Conveyor",
                  quantity: 5
                },
                {
                  item: "GreenStickyGear",
                  quantity: 3
                }
              ],
              outputs: [
                {
                  item: "ConveyorRandomizer",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Conveyor",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "ConveyorRight",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Conveyor",
                  quantity: 5
                },
                {
                  item: "BlueStickyGear",
                  quantity: 3
                }
              ],
              outputs: [
                {
                  item: "ConveyorSplitter",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Conveyor",
                  quantity: 5
                },
                {
                  item: "BlueStickyGear",
                  quantity: 3
                },
                {
                  item: "CrystallizedIron",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "ConveyorSplitterFiltered",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "IronIngot",
                  quantity: 80
                },
                {
                  item: "SteelRod",
                  quantity: 3
                },
                {
                  item: "PinkStickyGear",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "Conveyor",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "CoalBlock",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "Coal",
                  quantity: 10
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "IronBlock",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "IronIngot",
                  quantity: 10
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "Plow",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WateringCan",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 100
                },
                {
                  item: "IronIngot",
                  quantity: 50
                }
              ],
              outputs: [
                {
                  item: "BlastFurnace",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 20
                },
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "Campfire",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 20
                },
                {
                  item: "IronIngot",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "Furnace",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Glass",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "GlassPane",
                  quantity: 6
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakPlank",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "OakPlankSlab",
                  quantity: 2
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakPlank",
                  quantity: 3
                }
              ],
              outputs: [
                {
                  item: "OakPlankStair",
                  quantity: 4
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Coal",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "CoalBlock",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "IronIngot",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "IronBlock",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "SmoothStone",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "CarvedStone",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "StoneBrick",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "MossyStoneBrick",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "StoneBrick",
                  quantity: 1
                }
              ],
              outputs: [
                {
                  item: "StoneBrickSlab",
                  quantity: 2
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "StoneBrick",
                  quantity: 3
                }
              ],
              outputs: [
                {
                  item: "StoneBrickStair",
                  quantity: 4
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "StoneAxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WoodAxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "StonePickaxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WoodPickaxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "Stone",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "StoneShovel",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WoodShovel",
                  quantity: 1
                }
              ]
            });
        }
    }
    /**The IndustrialWorkbench recipe list constructor by id */
    export const _12 = IndustrialWorkbench;

    /**The StarterWorkbench recipe list constructor */
    export class StarterWorkbench extends RecipeList {
        public readonly id: number = 13;
        public readonly systemName: string = `StarterWorkbench`;
        public constructor() {
            super();
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 20
                }
              ],
              outputs: [
                {
                  item: "BasicWorkbench",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WoodAxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WoodPickaxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WoodShovel",
                  quantity: 1
                }
              ]
            });
        }
    }
    /**The StarterWorkbench recipe list constructor by id */
    export const _13 = StarterWorkbench;

    /**The Anvil recipe list constructor */
    export class Anvil extends RecipeList {
        public readonly id: number = 8;
        public readonly systemName: string = `Anvil`;
        public constructor() {
            super();
            this.AddRecipe({
              inputs: [
                {
                  item: "IronIngot",
                  quantity: 25
                }
              ],
              outputs: [
                {
                  item: "IronRod",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "SteelIngot",
                  quantity: 25
                }
              ],
              outputs: [
                {
                  item: "SteelRod",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "Plow",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "OakWood",
                  quantity: 10
                }
              ],
              outputs: [
                {
                  item: "WateringCan",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "SteelRod",
                  quantity: 1
                },
                {
                  item: "IronIngot",
                  quantity: 50
                }
              ],
              outputs: [
                {
                  item: "IronAxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "SteelRod",
                  quantity: 1
                },
                {
                  item: "IronIngot",
                  quantity: 50
                }
              ],
              outputs: [
                {
                  item: "IronPickaxe",
                  quantity: 1
                }
              ]
            });
            this.AddRecipe({
              inputs: [
                {
                  item: "SteelRod",
                  quantity: 1
                },
                {
                  item: "IronIngot",
                  quantity: 50
                }
              ],
              outputs: [
                {
                  item: "IronShovel",
                  quantity: 1
                }
              ]
            });
        }
    }
    /**The Anvil recipe list constructor by id */
    export const _8 = Anvil;

    /**All recipe list types */
    export type All = BasicWorkbench | Workbench | IndustrialWorkbench | StarterWorkbench | Anvil;
    
    /**Maps constructors to recipe lists */
    export const All = new Map<Constructor<All>, All>();

    /**Keys of ids */
    export type IdKeys<N extends number> = Extract<keyof typeof RecipeLists, `_${N}`>;

    /**Gets a recipe list from its constructor */
    export function FromConstructor<C extends Constructor<All>, I extends InstanceType<C>>(cons: C): I {
        let item = All.get(cons);
        if (!item) {
            item = new cons();
            All.set(cons, item);
        }
        return item as I;
    }

    /**Gets a recipe list from its id */
    export function FromID<N extends number, K extends IdKeys<N>, I extends InstanceType<(typeof RecipeLists)[K]>>(id: N): I | undefined {
        const cons = RecipeLists[`_${id}` as K];
        if (!cons) return undefined;
        return FromConstructor(cons) as I;
    }

    /**Gets a id from its constructor */
    export function GetID<I extends All, C extends Constructor<I>>(cons: C): number {
        const instance = FromConstructor(cons);
        return instance.id;
    }

    /**Gets a recipe list from its bench's system name */
    export function GetFromSystemName(systemName: string): RecipeList | undefined {
        const cons = RecipeLists[`${systemName}` as keyof typeof RecipeLists];
        if (!cons) return undefined;
        return FromConstructor(cons as Constructor<RecipeList>);
    }
}