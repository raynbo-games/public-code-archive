export interface PlaceBlockEvent {
    input: {
        type: "place-block";
        position: Vector3;
        rotation: number;
    };
    output: undefined;
}

export interface HitBlockEvent {
    input: {
        type: "hit-block";
        position: Vector3;
        normal: Vector3;
    };
    output: {
        block: number,
        broke: boolean,
        health: number,
        lastHealth: number,
        position: Vector3,
    } | undefined;
}

export interface HarvestCropEvent {
    input: {
        type: "harvest-crop";
        position: Vector3;
    };
    output: undefined;
}

export interface GetBlockEvent {
    input: {
        type: "get-block";
        position: Vector3;
    };
    output: {
        id: number;
        position: Vector3;
        rotation: number;
    };
}

export interface CraftRecipeEvent {
    input: {
        type: "craft-recipe";
        listId: number;
        recipeIndex: number;
        quantity: number;
    };
    output: undefined;
}

export interface PlowDirtEvent {
    input: {
        type: "plow-dirt";
        position: Vector3;
    };
    output: undefined;
}

export interface WaterDirtEvent {
    input: {
        type: "water-dirt";
        position: Vector3;
    };
    output: undefined;
}

export interface DropItemEvent {
    input: {
        type: "drop-item";
    };
    output: undefined;
}

export interface PickupItemEvent {
    input: {
        type: "pickup-item";
        netId: number;
    };
    output: undefined;
}

export type Events = PlaceBlockEvent | HitBlockEvent | GetBlockEvent | PlowDirtEvent | WaterDirtEvent | CraftRecipeEvent | DropItemEvent | PickupItemEvent | HarvestCropEvent;

export const eventData = new Map<Events["input"]["type"], {
    timeout?: number,
    canLoop?: boolean,
}>([
    ["hit-block", {
        timeout: 0.5,
        canLoop: true,
    }],
    ["plow-dirt", {
        timeout: 0.15,
        canLoop: true,
    }],
    ["water-dirt", {
        timeout: 0.15,
        canLoop: true,
    }],
    ["place-block", {
        timeout: 0.15,
        canLoop: true,
    }],
    ["pickup-item", {
        timeout: 0.25,
        canLoop: true,
    }],
    ["harvest-crop", {
        timeout: 0.25,
        canLoop: true,
    }],
    ["craft-recipe", {
        timeout: 0.25,
        canLoop: true,
    }],
]);

export enum EventError {
    None = "None",
    Failed = "Failed",
    Timeout = "Timeout",
    InvalidInput = "Invalid Input",
    InvalidOutput = "Invalid Output",
    InvalidEvent = "Invalid Event",
}