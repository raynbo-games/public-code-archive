import { BlockData } from "../Data/BlockList";

export default class PlotData {
    public level: number = 0;
    public placedBlocks: BlockData[] = [];
    public value: number = 0;
    public linkedSave: string | undefined = undefined;

    public constructor(overrides?: PlotData) {
        if (overrides !== undefined) {
            this.level = overrides.level;
            this.placedBlocks = overrides.placedBlocks;
            this.value = overrides.value;
            this.linkedSave = overrides.linkedSave;
        }
    }
}