export const WeaponItems: WeaponItem[] = [
    {
        name: "Wood Sword",
        prefabPath: "Assets/Resources/Weapons/Wood Sword.prefab",
        iconPath: "Assets/Resources/Weapons/WoodSwordIcon.png",
        damage: 10,
        swingSpeed: 0.5,
        damageDelay: 0.25,
        criticalChance: 5,
        criticalDamage: 20,
        resourcesPerHit: 20,
        gemsCost: 0,
        resourceCost: 0,
        levelReq: 0,
        stunTime: 0.25,
        range: 2,
    },
    {
        name: "Stone Sword",
        prefabPath: "Assets/Resources/Weapons/StoneSword.prefab",
        iconPath: "Assets/Resources/Weapons/StoneSwordIcon.png",
        damage: 15,
        swingSpeed: 0.5,
        damageDelay: 0.25,
        criticalChance: 6,
        criticalDamage: 25,
        resourcesPerHit: 30,
        gemsCost: 20,
        resourceCost: 1000,
        levelReq: 1,
        stunTime: 0.25,
        range: 2,
    },
    {
        name: "Iron Sword",
        prefabPath: "Assets/Resources/Weapons/IronSword.prefab",
        iconPath: "Assets/Resources/Weapons/IronSwordIcon.png",
        damage: 20,
        swingSpeed: 0.5,
        damageDelay: 0.25,
        criticalChance: 7.5,
        criticalDamage: 30,
        resourcesPerHit: 40,
        gemsCost: 60,
        resourceCost: 6000,
        levelReq: 4,
        stunTime: 0.25,
        range: 2,
    },
    {
        name: "Diamond Sword",
        prefabPath: "Assets/Resources/Weapons/DiamondSword.prefab",
        iconPath: "Assets/Resources/Weapons/DiamondSwordIcon.png",
        damage: 25,
        swingSpeed: 0.5,
        damageDelay: 0.25,
        criticalChance: 10,
        criticalDamage: 40,
        resourcesPerHit: 50,
        gemsCost: 100,
        resourceCost: 10000,
        levelReq: 6,
        stunTime: 0.25,
        range: 2,
    },
    {
        name: "Crystal Sword",
        prefabPath: "Assets/Resources/Weapons/CrystalSword.prefab",
        iconPath: "Assets/Resources/Weapons/CrystalSwordIcon.png",
        damage: 25,
        swingSpeed: 0.4,
        damageDelay: 0.2,
        criticalChance: 10,
        criticalDamage: 40,
        resourcesPerHit: 50,
        gemsCost: 300,
        resourceCost: 40000,
        levelReq: 10,
        stunTime: 0.25,
        range: 2,
    },
    {
        name: "Diamond Hammer",
        prefabPath: "Assets/Resources/Weapons/DiamondHammer.prefab",
        iconPath: "Assets/Resources/Weapons/DiamondHammerIcon.png",
        damage: 25,
        swingSpeed: 1,
        damageDelay: 0.5,
        criticalChance: 10,
        criticalDamage: 40,
        resourcesPerHit: 50,
        gemsCost: 200,
        resourceCost: 20000,
        levelReq: 8,
        stunTime: 0.5,
        range: 2,
    }
]

export type WeaponItem = {
    name: string;
    prefabPath: string;
    iconPath: string;
    damage: number;
    swingSpeed: number;
    damageDelay: number;
    criticalChance: number;
    criticalDamage: number;
    resourcesPerHit: number;
    gemsCost: number;
    resourceCost: number;
    levelReq: number;
    stunTime: number;
    range: number;
}