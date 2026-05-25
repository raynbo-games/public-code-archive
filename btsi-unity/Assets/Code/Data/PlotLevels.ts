export const PlotLevels: PlotLevel[] = [
    {
        level: 0,
        size: 15,
        gemsCost: 0,
        resourceCost: 0,
        levelReq: 0,
    },
]

export type PlotLevel = {
    level: number;
    size: number;
    gemsCost: number;
    resourceCost: number;
    levelReq: number;
}