export const MultiDisasters: MultiDisaster[] = [
    {
        quantity: 2,
        resourceCost: 2000,
        gemsCost: 20,
    },
    {
        quantity: 3,
        resourceCost: 6000,
        gemsCost: 60,
    },
    {
        quantity: 4,
        resourceCost: 9000,
        gemsCost: 90,
    },
    {
        quantity: 5,
        resourceCost: 16000,
        gemsCost: 160,
    },
]

export type MultiDisaster = {
    quantity: number;
    resourceCost: number;
    gemsCost: number;
}