import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { ItemTag } from "./ItemTag";

/**The base item class for Industrio */
export abstract class Item {
    /**Unique item id */
    public abstract readonly id: number;
    /**Item display name */
    public abstract readonly name: string;
    /**Item system name */
    public abstract readonly systemName: string;
    /**Item display description */
    public abstract readonly description: string;
    /**Item tooltip display */
    public abstract readonly tooltip: string;
    /**The date text of last of when this item was last obtainable */
    public readonly limited?: string;
    /**Item tags */
    public abstract readonly tags: Constructor<ItemTag>[];

    /**Asset item icon (Client only) */
    public readonly icon: Texture2D | undefined = undefined;
    /**Asset item tool (Client only) */
    public readonly tool: GameObject | undefined = undefined;
}