import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { ToolType } from "Code/Data/Classes/ToolType";
import { ToolTypes } from "Code/Data/Build/ToolTypes";
import { Tool } from "Code/Data/Classes/Tool";

/**A generated namespace for all tools in the game */
export namespace Tools {

    /**Tool class for GodBreaker constructor */
    export class GodBreaker extends Tool {
        public readonly id: number = 40;
        public readonly systemName: string = `GodBreaker`;
        public readonly swingSpeed: number = 0.1;
        public readonly damage: number = 1000000;
        public readonly toolTypes: Constructor<ToolType>[] = [ToolTypes.BlockBreaker, ToolTypes.Godly];
    }
    /**The GodBreaker tool class constructor by id */
    export const _40 = GodBreaker;

    /**Tool class for Plow constructor */
    export class Plow extends Tool {
        public readonly id: number = 43;
        public readonly systemName: string = `Plow`;
        public readonly swingSpeed: number = 0;
        public readonly damage: number = 0;
        public readonly toolTypes: Constructor<ToolType>[] = [ToolTypes.Plow];
    }
    /**The Plow tool class constructor by id */
    export const _43 = Plow;

    /**Tool class for WateringCan constructor */
    export class WateringCan extends Tool {
        public readonly id: number = 45;
        public readonly systemName: string = `WateringCan`;
        public readonly swingSpeed: number = 0;
        public readonly damage: number = 720;
        public readonly toolTypes: Constructor<ToolType>[] = [ToolTypes.WateringCan];
    }
    /**The WateringCan tool class constructor by id */
    export const _45 = WateringCan;

    /**Tool class for IronAxe constructor */
    export class IronAxe extends Tool {
        public readonly id: number = 80;
        public readonly systemName: string = `IronAxe`;
        public readonly swingSpeed: number = 0.5;
        public readonly damage: number = 20;
        public readonly toolTypes: Constructor<ToolType>[] = [ToolTypes.Axe, ToolTypes.BlockBreaker];
    }
    /**The IronAxe tool class constructor by id */
    export const _80 = IronAxe;

    /**Tool class for StoneAxe constructor */
    export class StoneAxe extends Tool {
        public readonly id: number = 81;
        public readonly systemName: string = `StoneAxe`;
        public readonly swingSpeed: number = 0.5;
        public readonly damage: number = 10;
        public readonly toolTypes: Constructor<ToolType>[] = [ToolTypes.Axe, ToolTypes.BlockBreaker];
    }
    /**The StoneAxe tool class constructor by id */
    export const _81 = StoneAxe;

    /**Tool class for WoodAxe constructor */
    export class WoodAxe extends Tool {
        public readonly id: number = 83;
        public readonly systemName: string = `WoodAxe`;
        public readonly swingSpeed: number = 0.5;
        public readonly damage: number = 5;
        public readonly toolTypes: Constructor<ToolType>[] = [ToolTypes.Axe, ToolTypes.BlockBreaker, ToolTypes.StarterItem];
    }
    /**The WoodAxe tool class constructor by id */
    export const _83 = WoodAxe;

    /**Tool class for IronPickaxe constructor */
    export class IronPickaxe extends Tool {
        public readonly id: number = 84;
        public readonly systemName: string = `IronPickaxe`;
        public readonly swingSpeed: number = 0.5;
        public readonly damage: number = 20;
        public readonly toolTypes: Constructor<ToolType>[] = [ToolTypes.Pickaxe, ToolTypes.BlockBreaker];
    }
    /**The IronPickaxe tool class constructor by id */
    export const _84 = IronPickaxe;

    /**Tool class for StonePickaxe constructor */
    export class StonePickaxe extends Tool {
        public readonly id: number = 85;
        public readonly systemName: string = `StonePickaxe`;
        public readonly swingSpeed: number = 0.5;
        public readonly damage: number = 10;
        public readonly toolTypes: Constructor<ToolType>[] = [ToolTypes.Pickaxe, ToolTypes.BlockBreaker];
    }
    /**The StonePickaxe tool class constructor by id */
    export const _85 = StonePickaxe;

    /**Tool class for WoodPickaxe constructor */
    export class WoodPickaxe extends Tool {
        public readonly id: number = 86;
        public readonly systemName: string = `WoodPickaxe`;
        public readonly swingSpeed: number = 0.5;
        public readonly damage: number = 5;
        public readonly toolTypes: Constructor<ToolType>[] = [ToolTypes.Pickaxe, ToolTypes.BlockBreaker];
    }
    /**The WoodPickaxe tool class constructor by id */
    export const _86 = WoodPickaxe;

    /**Tool class for IronShovel constructor */
    export class IronShovel extends Tool {
        public readonly id: number = 87;
        public readonly systemName: string = `IronShovel`;
        public readonly swingSpeed: number = 0.5;
        public readonly damage: number = 20;
        public readonly toolTypes: Constructor<ToolType>[] = [ToolTypes.Shovel, ToolTypes.BlockBreaker];
    }
    /**The IronShovel tool class constructor by id */
    export const _87 = IronShovel;

    /**Tool class for StoneShovel constructor */
    export class StoneShovel extends Tool {
        public readonly id: number = 88;
        public readonly systemName: string = `StoneShovel`;
        public readonly swingSpeed: number = 0.5;
        public readonly damage: number = 10;
        public readonly toolTypes: Constructor<ToolType>[] = [ToolTypes.Shovel, ToolTypes.BlockBreaker];
    }
    /**The StoneShovel tool class constructor by id */
    export const _88 = StoneShovel;

    /**Tool class for WoodShovel constructor */
    export class WoodShovel extends Tool {
        public readonly id: number = 89;
        public readonly systemName: string = `WoodShovel`;
        public readonly swingSpeed: number = 0.5;
        public readonly damage: number = 5;
        public readonly toolTypes: Constructor<ToolType>[] = [ToolTypes.Shovel, ToolTypes.BlockBreaker];
    }
    /**The WoodShovel tool class constructor by id */
    export const _89 = WoodShovel;

    /**All tool types */
    export type All = GodBreaker | Plow | WateringCan | IronAxe | StoneAxe | WoodAxe | IronPickaxe | StonePickaxe | WoodPickaxe | IronShovel | StoneShovel | WoodShovel;
    
    /**Maps constructors to tools */
    export const All = new Map<Constructor<All>, All>([
        [GodBreaker, new GodBreaker()],
        [Plow, new Plow()],
        [WateringCan, new WateringCan()],
        [IronAxe, new IronAxe()],
        [StoneAxe, new StoneAxe()],
        [WoodAxe, new WoodAxe()],
        [IronPickaxe, new IronPickaxe()],
        [StonePickaxe, new StonePickaxe()],
        [WoodPickaxe, new WoodPickaxe()],
        [IronShovel, new IronShovel()],
        [StoneShovel, new StoneShovel()],
        [WoodShovel, new WoodShovel()]
    ]);

    /**Keys of ids */
    export type IdKeys<N extends number> = Extract<keyof typeof Tools, `_${N}`>;

    /**Gets a tool from its constructor */
    export function FromConstructor<C extends Constructor<All>, I extends InstanceType<C>>(cons: C): I {
        return All.get(cons) as I;
    }

    /**Gets a tool from its id */
    export function FromID<N extends number, K extends IdKeys<N>, I extends InstanceType<(typeof Tools)[K]>>(id: N): I | undefined {
        const cons = Tools[`_${id}` as K];
        if (!cons) return undefined;
        return FromConstructor(cons) as I;
    }

    /**Gets a id from its constructor */
    export function GetID<I extends All, C extends Constructor<I>>(cons: C): number {
        return FromConstructor(cons).id;
    }

    /**Gets a tool from its system name */
    export function GetFromSystemName(systemName: string): Tool | undefined {
        const cons = Tools[`${systemName}` as keyof typeof Tools];
        if (!cons) return undefined;
        return FromConstructor(cons as Constructor<Tool>);
    }
}