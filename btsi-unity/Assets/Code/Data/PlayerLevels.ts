export const PlayerLevels: PlayerLevel[] = [
    {
        level: 0,
        requiredXp: 0,
        maxHealth: 100,
        damageMultiplier: 1,
        resourceMultiplier: 1,
    },
    {
        level: 1,
        requiredXp: 100,
        maxHealth: 105,
        damageMultiplier: 1.05,
        resourceMultiplier: 1.1,
    },
    {
        level: 2,
        requiredXp: 150,
        maxHealth: 110,
        damageMultiplier: 1.1,
        resourceMultiplier: 1.2,
    },
    {
        level: 3,
        requiredXp: 200,
        maxHealth: 115,
        damageMultiplier: 1.15,
        resourceMultiplier: 1.3,
    },
    {
        level: 4,
        requiredXp: 250,
        maxHealth: 120,
        damageMultiplier: 1.2,
        resourceMultiplier: 1.4,
    },
    {
        level: 5,
        requiredXp: 300,
        maxHealth: 125,
        damageMultiplier: 1.25,
        resourceMultiplier: 1.5,
    },
    {
        level: 6,
        requiredXp: 350,
        maxHealth: 130,
        damageMultiplier: 1.3,
        resourceMultiplier: 1.6,
    },
    {
        level: 7,
        requiredXp: 400,
        maxHealth: 135,
        damageMultiplier: 1.35,
        resourceMultiplier: 1.7,
    },
    {
        level: 8,
        requiredXp: 450,
        maxHealth: 140,
        damageMultiplier: 1.4,
        resourceMultiplier: 1.8,
    },
    {
        level: 9,
        requiredXp: 500,
        maxHealth: 145,
        damageMultiplier: 1.45,
        resourceMultiplier: 1.9,
    },
    {
        level: 10,
        requiredXp: 550,
        maxHealth: 150,
        damageMultiplier: 1.5,
        resourceMultiplier: 2,
    },
]

export type PlayerLevel = {
    level: number;
    requiredXp: number;
    maxHealth: number;
    damageMultiplier: number;
    resourceMultiplier: number;
}