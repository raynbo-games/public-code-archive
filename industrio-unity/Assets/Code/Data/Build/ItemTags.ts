import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { ItemTag } from "Code/Data/Classes/ItemTag";

/**A generated namespace for all item tags in the game */
export namespace ItemTags {


    /**The item tag class for Unbreakable constructor */
    export class Unbreakable extends ItemTag {
        public readonly id: number = 2;
        public readonly name: string = `Unbreakable`;
        public readonly systemName: string = `Unbreakable`;
    }
    /**The Unbreakable item tag constructor by id */
    export const _2 = Unbreakable;


    /**The item tag class for Unobtainable constructor */
    export class Unobtainable extends ItemTag {
        public readonly id: number = 3;
        public readonly name: string = `Unobtainable`;
        public readonly systemName: string = `Unobtainable`;
    }
    /**The Unobtainable item tag constructor by id */
    export const _3 = Unobtainable;


    /**The item tag class for Limited constructor */
    export class Limited extends ItemTag {
        public readonly id: number = 4;
        public readonly name: string = `Limited`;
        public readonly systemName: string = `Limited`;
    }
    /**The Limited item tag constructor by id */
    export const _4 = Limited;


    /**The item tag class for Block constructor */
    export class Block extends ItemTag {
        public readonly id: number = 5;
        public readonly name: string = `Block`;
        public readonly systemName: string = `Block`;
    }
    /**The Block item tag constructor by id */
    export const _5 = Block;


    /**The item tag class for Machine constructor */
    export class Machine extends ItemTag {
        public readonly id: number = 9;
        public readonly name: string = `Machine`;
        public readonly systemName: string = `Machine`;
    }
    /**The Machine item tag constructor by id */
    export const _9 = Machine;


    /**The item tag class for Craftable constructor */
    export class Craftable extends ItemTag {
        public readonly id: number = 10;
        public readonly name: string = `Craftable`;
        public readonly systemName: string = `Craftable`;
    }
    /**The Craftable item tag constructor by id */
    export const _10 = Craftable;


    /**The item tag class for StarterItem constructor */
    export class StarterItem extends ItemTag {
        public readonly id: number = 14;
        public readonly name: string = `Starter Item`;
        public readonly systemName: string = `StarterItem`;
    }
    /**The StarterItem item tag constructor by id */
    export const _14 = StarterItem;


    /**The item tag class for Tool constructor */
    export class Tool extends ItemTag {
        public readonly id: number = 41;
        public readonly name: string = `Tool`;
        public readonly systemName: string = `Tool`;
    }
    /**The Tool item tag constructor by id */
    export const _41 = Tool;


    /**The item tag class for Crop constructor */
    export class Crop extends ItemTag {
        public readonly id: number = 75;
        public readonly name: string = `Crop`;
        public readonly systemName: string = `Crop`;
    }
    /**The Crop item tag constructor by id */
    export const _75 = Crop;


    /**The item tag class for Harvestable constructor */
    export class Harvestable extends ItemTag {
        public readonly id: number = 90;
        public readonly name: string = `Harvestable`;
        public readonly systemName: string = `Harvestable`;
    }
    /**The Harvestable item tag constructor by id */
    export const _90 = Harvestable;

    /**All item tag types */
    export type All = Unbreakable | Unobtainable | Limited | Block | Machine | Craftable | StarterItem | Tool | Crop | Harvestable;
    
    /**Maps constructors to items */
    export const All = new Map<Constructor<All>, All>();

    /**Keys of ids */
    export type IdKeys<N extends number> = Extract<keyof typeof ItemTags, `_${N}`>;

    /**Gets a item tag from its constructor */
    export function FromConstructor<C extends Constructor<All>, I extends InstanceType<C>>(cons: C): I {
        let tag = All.get(cons);
        if (!tag) {
            tag = new cons();
            All.set(cons, tag);
        }
        return tag as I;
    }

    /**Gets a item tag from its id */
    export function FromID<N extends number, K extends IdKeys<N>, I extends InstanceType<(typeof ItemTags)[K]>>(id: N): I | undefined {
        const cons = ItemTags[`_${id}` as K];
        if (!cons) return undefined;
        return FromConstructor(cons) as I;
    }

    /**Gets a id from its constructor */
    export function GetID<I extends All, C extends Constructor<I>>(cons: C): number {
        const instance = FromConstructor(cons);
        return instance.id;
    }

    /**Gets a item tag from its system name */
    export function GetFromSystemName(systemName: string): ItemTag | undefined {
        const cons = ItemTags[`${systemName}` as keyof typeof ItemTags];
        if (!cons) return undefined;
        return FromConstructor(cons as Constructor<ItemTag>);
    }
}