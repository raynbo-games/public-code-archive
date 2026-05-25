/**The base item tag class for Industrio */
export abstract class ItemTag {
    /**Unique id for this tag */
    public abstract readonly id: number;
    /**Tag display name */
    public abstract readonly name: string;
    /**Tag system name */
    public abstract readonly systemName: string;
}