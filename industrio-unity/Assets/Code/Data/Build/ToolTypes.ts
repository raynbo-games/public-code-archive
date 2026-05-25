import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { ToolType } from "Code/Data/Classes/ToolType";

/**A generated namespace for all tool types in the game */
export namespace ToolTypes {


    /**The tool type class for Pickaxe constructor */
    export class Pickaxe extends ToolType {
        public readonly id: number = 7;
        public readonly name: string = `Pickaxe`;
        public readonly systemName: string = `Pickaxe`;
    }
    /**The Pickaxe item tag constructor by id */
    export const _7 = Pickaxe;


    /**The tool type class for BlockBreaker constructor */
    export class BlockBreaker extends ToolType {
        public readonly id: number = 38;
        public readonly name: string = `Block Breaker`;
        public readonly systemName: string = `BlockBreaker`;
    }
    /**The BlockBreaker item tag constructor by id */
    export const _38 = BlockBreaker;


    /**The tool type class for Godly constructor */
    export class Godly extends ToolType {
        public readonly id: number = 39;
        public readonly name: string = `Godly`;
        public readonly systemName: string = `Godly`;
    }
    /**The Godly item tag constructor by id */
    export const _39 = Godly;


    /**The tool type class for Plow constructor */
    export class Plow extends ToolType {
        public readonly id: number = 42;
        public readonly name: string = `Plow`;
        public readonly systemName: string = `Plow`;
    }
    /**The Plow item tag constructor by id */
    export const _42 = Plow;


    /**The tool type class for WateringCan constructor */
    export class WateringCan extends ToolType {
        public readonly id: number = 44;
        public readonly name: string = `Watering Can`;
        public readonly systemName: string = `WateringCan`;
    }
    /**The WateringCan item tag constructor by id */
    export const _44 = WateringCan;


    /**The tool type class for Shovel constructor */
    export class Shovel extends ToolType {
        public readonly id: number = 49;
        public readonly name: string = `Shovel`;
        public readonly systemName: string = `Shovel`;
    }
    /**The Shovel item tag constructor by id */
    export const _49 = Shovel;


    /**The tool type class for Axe constructor */
    export class Axe extends ToolType {
        public readonly id: number = 59;
        public readonly name: string = `Axe`;
        public readonly systemName: string = `Axe`;
    }
    /**The Axe item tag constructor by id */
    export const _59 = Axe;


    /**The tool type class for StarterItem constructor */
    export class StarterItem extends ToolType {
        public readonly id: number = 82;
        public readonly name: string = `Starter Item`;
        public readonly systemName: string = `StarterItem`;
    }
    /**The StarterItem item tag constructor by id */
    export const _82 = StarterItem;

    /**All tool types */
    export type All = Pickaxe | BlockBreaker | Godly | Plow | WateringCan | Shovel | Axe | StarterItem;
    
    /**Maps constructors to tool types */
    export const All = new Map<Constructor<All>, All>();

    /**Keys of ids */
    export type IdKeys<N extends number> = Extract<keyof typeof ToolTypes, `_${N}`>;

    /**Gets a tool type from its constructor */
    export function FromConstructor<C extends Constructor<All>, I extends InstanceType<C>>(cons: C): I {
        let tag = All.get(cons);
        if (!tag) {
            tag = new cons();
            All.set(cons, tag);
        }
        return tag as I;
    }

    /**Gets a tool type from its id */
    export function FromID<N extends number, K extends IdKeys<N>, I extends InstanceType<(typeof ToolTypes)[K]>>(id: N): I | undefined {
        const cons = ToolTypes[`_${id}` as K];
        if (!cons) return undefined;
        return FromConstructor(cons) as I;
    }

    /**Gets a id from its constructor */
    export function GetID<I extends All, C extends Constructor<I>>(cons: C): number {
        const instance = FromConstructor(cons);
        return instance.id;
    }

    /**Gets a tool type from its system name */
    export function GetFromSystemName(systemName: string): ToolType | undefined {
        const cons = ToolTypes[`${systemName}` as keyof typeof ToolTypes];
        if (!cons) return undefined;
        return FromConstructor(cons as Constructor<ToolType>);
    }
}