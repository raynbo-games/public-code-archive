import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { ToolType } from "./ToolType";

/**The base tool class for Industrio */
export abstract class Tool {
    /**Unique item id */
    public abstract readonly id: number;
    /**Tool system name */
    public abstract readonly systemName: string;
    /**The number of seconds per hit */
    public abstract readonly swingSpeed: number;
    /**The damage that this tool does */
    public abstract readonly damage: number;
    /**Tool types */
    public abstract readonly toolTypes: Constructor<ToolType>[];
}