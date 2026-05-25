/**The base tool type class for Industrio */
export abstract class ToolType {
    /**Unique id that this tool type links to */
    public abstract readonly id: number;
    /**Tool type display name */
    public abstract readonly name: string;
    /**Tool type system name */
    public abstract readonly systemName: string;
}