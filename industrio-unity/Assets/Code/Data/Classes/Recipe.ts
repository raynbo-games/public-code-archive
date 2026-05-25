import { DropTableUtil } from "Code/Utility/DropTableUtil";
import { Items } from "../Build/Items";
import { Item } from "./Item";

export interface RawRecipe {
    inputs: {
        item: string;
        quantity: number;
    }[],
    outputs: DropTableUtil.Data;
}

export interface Recipe {
    item: Item;
    inputs: [item: number, quantity: number][];
    outputs: [item: number, quantity: number, maxQuantity: number][];
    table: DropTableUtil.Type;
    GetCraftInput: (quantity: number) => [item: number, quantity: number][];
    GetCraftOutput: (quantity: number) => [item: number, quantity: number][];
}

/**The base recipe list class for Industrio */
export abstract class RecipeList {
    /**Bench id */
    public abstract readonly id: number;
    /**Bench system name */
    public abstract readonly systemName: string;
    /**Recipes */
    public readonly recipes: Recipe[] = [];

    public AddRecipe(raw: RawRecipe): void {
        const inputs = raw.inputs.map((v) => [Items.GetFromSystemName(v.item)!.id, v.quantity]) as [number, number][];
        const dropTable = DropTableUtil.CreateFromData(raw.outputs);
        const recipe: Recipe = {
            item: Items.GetFromSystemName(raw.outputs[0].item)!,
            inputs: inputs,
            outputs: raw.outputs.map((v) => {
                const item = Items.GetFromSystemName(v.item)!;
                const d = dropTable.find((v2) => v2.itemId === item.id)!;
                return [item.id, (v.quantity ?? 0) + math.min(...d.quantities), (v.quantity ?? 0) + math.max(...d.quantities)];
            }) as [number, number, number][],
            table: dropTable,
            GetCraftInput: (quantity: number) => {
                if (quantity <= 0) return [];
                return inputs.map((v) => [v[0], v[1] * quantity]);
            },
            GetCraftOutput: (quantity: number) => {
                if (quantity <= 0) return [];
                let outputs: {item: number, quantity: number}[] = [];
                const addToDrop = (multiplier: number) => {
                    DropTableUtil.Roll(dropTable).forEach((v) => {
                        let data = outputs.find((i) => i.item === v.itemId)
                        if (!data) { data = { item: v.itemId, quantity: 0 }; outputs.push(data); }
                        data.quantity += v.quantity * multiplier;
                    });
                }
                if (quantity > 100) {
                    const segments = math.floor(quantity / 100);
                    for (let i = 0; i < segments; i++) addToDrop(100);
                    addToDrop(quantity - segments * 100);
                }
                else if (quantity > 10) {
                    const segments = math.floor(quantity / 10);
                    for (let i = 0; i < segments; i++) addToDrop(10);
                    addToDrop(quantity - segments * 10);
                }
                else {
                    for (let i = 0; i < quantity; i++) addToDrop(1);
                }
                return outputs.map((v) => [v.item, v.quantity]);
            },
        }
        this.recipes.push(recipe);
    }
}