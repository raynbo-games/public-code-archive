import BotSpawner, { BotData } from "Code/BotSpawner";

export enum BlockCategory {
    Basic = "Basic",
    Wall = "Wall",
    None = "None",
    Trap = "Trap",
}

export enum BlockSubCategory {
    TShaped = "T-Shaped",
    LShaped = "L-Shaped",
    XShaped = "X-Shaped",
    Basic = "Basic",
    Cube = "Cube",
    Wedge = "Wedge",
    Cylinder = "Cylinder",
    None = "None",
}

export type Block = {
    maxHealth: number;
    resourceCost: number;
    name: string;
    occupancy?: Vector3[];
    onDamaged?: (block: BlockData, damage: number, bot?: BotData) => boolean,
}

export type BlockData = {
    health: number,
    position: Vector3,
    name: string,
    rotation?: number,
}

export const OnBlockDamaged = (block: BlockData, damage: number, bot?: BotData) => {
    if (!$SERVER) return true;
    block.health -= damage;
    if (block.health <= 0) return true;
    return false;
}

export const foundationBlockPrefabPath = "Assets/Resources/Blocks/Floor.prefab";

export const BlockList: Block[] = [
    {
        maxHealth: 5,
        resourceCost: 40,
        name: "Fly Trap",
        onDamaged: (block, damage, bot) => {
            if (!$SERVER) return true;
            if (bot) {
                BotSpawner.DamageBot(bot.char, 10);
                if (bot.char.IsAlive()) bot.char.movement.AddImpulse(new Vector3(0, 30, 0));
                block.health -= 1;
            } else {
                block.health -= damage;
            }
            if (block.health <= 0) return true;
            return false;
        },
    },
    {
        maxHealth: 10,
        resourceCost: 10,
        name: "Plastic Block",
    },
    {
        maxHealth: 20,
        resourceCost: 20,
        name: "Plastic Door",
        occupancy: [
            new Vector3(0, 0, 0),
            new Vector3(0, 1, 0),
        ],
    },
    {
        maxHealth: 10,
        resourceCost: 10,
        name: "Plastic Wall",
    },
    {
        maxHealth: 10,
        resourceCost: 10,
        name: "Plastic Wall L",
    },
    {
        maxHealth: 10,
        resourceCost: 10,
        name: "Plastic Wall T",
    },
    {
        maxHealth: 10,
        resourceCost: 10,
        name: "Plastic Wall X",
    },
    {
        maxHealth: 10,
        resourceCost: 10,
        name: "Plastic Stair",
    },
    {
        maxHealth: 10,
        resourceCost: 10,
        name: "Plastic Inner Corner Stair",
    },
    {
        maxHealth: 10,
        resourceCost: 10,
        name: "Plastic Outer Corner Stair",
    },
    {
        maxHealth: 10,
        resourceCost: 10,
        name: "Plastic Wedge",
    },
    {
        maxHealth: 10,
        resourceCost: 10,
        name: "Plastic Inner Corner Wedge",
    },
    {
        maxHealth: 10,
        resourceCost: 10,
        name: "Plastic Outer Corner Wedge",
    },
    {
        maxHealth: 10,
        resourceCost: 10,
        name: "Plastic Side Wedge",
    },
    {
        maxHealth: 10,
        resourceCost: 10,
        name: "Plastic Half Corner Wedge",
    },
    {
        maxHealth: 20,
        resourceCost: 20,
        name: "Metal Block",
    },
    {
        maxHealth: 40,
        resourceCost: 40,
        name: "Metal Door",
        occupancy: [
            new Vector3(0, 0, 0),
            new Vector3(0, 1, 0),
        ],
    },
    {
        maxHealth: 20,
        resourceCost: 20,
        name: "Metal Wall",
    },
    {
        maxHealth: 20,
        resourceCost: 20,
        name: "Metal Wall L",
    },
    {
        maxHealth: 20,
        resourceCost: 20,
        name: "Metal Wall T",
    },
    {
        maxHealth: 20,
        resourceCost: 20,
        name: "Metal Wall X",
    },
    {
        maxHealth: 20,
        resourceCost: 20,
        name: "Metal Stair",
    },
    {
        maxHealth: 20,
        resourceCost: 20,
        name: "Metal Inner Corner Stair",
    },
    {
        maxHealth: 20,
        resourceCost: 20,
        name: "Metal Outer Corner Stair",
    },
    {
        maxHealth: 20,
        resourceCost: 20,
        name: "Metal Wedge",
    },
    {
        maxHealth: 20,
        resourceCost: 20,
        name: "Metal Inner Corner Wedge",
    },
    {
        maxHealth: 20,
        resourceCost: 20,
        name: "Metal Outer Corner Wedge",
    },
    {
        maxHealth: 20,
        resourceCost: 20,
        name: "Metal Side Wedge",
    },
    {
        maxHealth: 20,
        resourceCost: 20,
        name: "Metal Half Corner Wedge",
    },
    {
        maxHealth: 30,
        resourceCost: 30,
        name: "Iron Block",
    },
    {
        maxHealth: 60,
        resourceCost: 60,
        name: "Iron Door",
        occupancy: [
            new Vector3(0, 0, 0),
            new Vector3(0, 1, 0),
        ],
    },
    {
        maxHealth: 30,
        resourceCost: 30,
        name: "Iron Wall",
    },
    {
        maxHealth: 30,
        resourceCost: 30,
        name: "Iron Wall L",
    },
    {
        maxHealth: 30,
        resourceCost: 30,
        name: "Iron Wall T",
    },
    {
        maxHealth: 30,
        resourceCost: 30,
        name: "Iron Wall X",
    },
    {
        maxHealth: 30,
        resourceCost: 30,
        name: "Iron Stair",
    },
    {
        maxHealth: 30,
        resourceCost: 30,
        name: "Iron Inner Corner Stair",
    },
    {
        maxHealth: 30,
        resourceCost: 30,
        name: "Iron Outer Corner Stair",
    },
    {
        maxHealth: 30,
        resourceCost: 30,
        name: "Iron Wedge",
    },
    {
        maxHealth: 30,
        resourceCost: 30,
        name: "Iron Inner Corner Wedge",
    },
    {
        maxHealth: 30,
        resourceCost: 30,
        name: "Iron Outer Corner Wedge",
    },
    {
        maxHealth: 30,
        resourceCost: 30,
        name: "Iron Side Wedge",
    },
    {
        maxHealth: 30,
        resourceCost: 30,
        name: "Iron Half Corner Wedge",
    },
    {
        maxHealth: 5,
        resourceCost: 5,
        name: "Glass Block",
    },
    {
        maxHealth: 5,
        resourceCost: 5,
        name: "Glass Door",
        occupancy: [
            new Vector3(0, 0, 0),
            new Vector3(0, 1, 0),
        ],
    },
    {
        maxHealth: 5,
        resourceCost: 5,
        name: "Glass Wall",
    },
    {
        maxHealth: 5,
        resourceCost: 5,
        name: "Glass Wall L",
    },
    {
        maxHealth: 5,
        resourceCost: 5,
        name: "Glass Wall T",
    },
    {
        maxHealth: 5,
        resourceCost: 5,
        name: "Glass Wall X",
    },
    {
        maxHealth: 5,
        resourceCost: 5,
        name: "Glass Stair",
    },
    {
        maxHealth: 5,
        resourceCost: 5,
        name: "Glass Inner Corner Stair",
    },
    {
        maxHealth: 5,
        resourceCost: 5,
        name: "Glass Outer Corner Stair",
    },
    {
        maxHealth: 5,
        resourceCost: 5,
        name: "Glass Wedge",
    },
    {
        maxHealth: 5,
        resourceCost: 5,
        name: "Glass Inner Corner Wedge",
    },
    {
        maxHealth: 5,
        resourceCost: 5,
        name: "Glass Outer Corner Wedge",
    },
    {
        maxHealth: 5,
        resourceCost: 5,
        name: "Glass Side Wedge",
    },
    {
        maxHealth: 5,
        resourceCost: 5,
        name: "Glass Half Corner Wedge",
    },
]