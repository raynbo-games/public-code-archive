export const HealthItems: HealthItem[] = [
    {
        name: "Apple",
        prefabPath: "Assets/Resources/HealthItems/Apple.prefab",
        iconPath: "Assets/Resources/HealthItems/AppleIcon.png",
        health: 10,
        useSpeed: 3,
        usesPerRound: 3,
        gemsCost: 0,
        resourceCost: 0,
        levelReq: 0,
    },
    {
        name: "Kiwi",
        prefabPath: "Assets/Resources/HealthItems/Kiwi.prefab",
        iconPath: "Assets/Resources/HealthItems/KiwiIcon.png",
        health: 15,
        useSpeed: 4,
        usesPerRound: 3,
        gemsCost: 40,
        resourceCost: 1000,
        levelReq: 1,
    },
    {
        name: "Pineapple",
        prefabPath: "Assets/Resources/HealthItems/Pineapple.prefab",
        iconPath: "Assets/Resources/HealthItems/PineappleIcon.png",
        health: 20,
        useSpeed: 5,
        usesPerRound: 3,
        gemsCost: 100,
        resourceCost: 6000,
        levelReq: 5,
    },
    {
        name: "Pancake",
        prefabPath: "Assets/Resources/HealthItems/Pancake.prefab",
        iconPath: "Assets/Resources/HealthItems/PancakeIcon.png",
        health: 40,
        useSpeed: 10,
        usesPerRound: 3,
        gemsCost: 300,
        resourceCost: 20000,
        levelReq: 8,
    }
]

export type HealthItem = {
    name: string;
    prefabPath: string;
    iconPath: string;
    health: number;
    useSpeed: number;
    usesPerRound: number;
    gemsCost: number;
    resourceCost: number;
    levelReq: number;
}