import { Items } from "Code/Data/Build/Items";

export namespace DropTableUtil {
    export type Data = {
        item: string;
        quantity?: number;
        table?: [number, number][],
    }[];

    export type Type = { itemId: number, quantities: number[], chances: readonly number[] }[];

    export type RollResult = { itemId: number, quantity: number }[];


    export function CreateFromData(data: Data): Type {
        const dropTable: Type = [];

        for (let i = 0; i < data.size(); i++) {
            const drop = data[i];
            if (!drop.table && !drop.quantity) continue;
            if (!drop.table && drop.quantity) {
                dropTable.push({ itemId: Items.GetFromSystemName(drop.item)!.id, quantities: [drop.quantity!], chances: table.freeze([100]) });
                continue;
            }
            const base = drop.quantity ?? 0;
            const quantities: number[] = [];
            const weights: number[] = [];
            let chance = 0;
            for (let t = 0; t < drop.table!.size(); t++) {
                quantities.push(drop.table![t][0] + base);
                chance += drop.table![t][1];
            }
            const empty = 100 - chance;
            let multiplier = 1;
            if (empty < 0) multiplier = 1 / ((math.abs(empty) + 100) / 100);
            for (let t = 0; t < drop.table!.size(); t++) {
                weights.push(drop.table![t][1] * multiplier);
            }
            if (empty > 0) {
                quantities.push(base);
                weights.push(empty);
            }

            dropTable.push({ itemId: Items.GetFromSystemName(drop.item)!.id, quantities: quantities, chances: table.freeze(weights) });
        }

        return dropTable;
    }

    let random = new Random();
    let randomCreated = os.time();
    const refreshFrequency = 60;

    export function GetRandom(): Random {
        if (randomCreated + refreshFrequency > os.time()) {
            random = new Random();
            randomCreated = os.time();
        }
        return random;
    }

    export function Roll(dropTable: Type): RollResult {
        const rng = GetRandom();
        const result: RollResult = [];
        dropTable.forEach((itemTable) => {
            const quantity = rng.PickItemWeighted(itemTable.quantities, itemTable.chances)[0];
            if (quantity === 0) return;
            result.push({ itemId: itemTable.itemId, quantity: quantity })
        });
        return result;
    }
}