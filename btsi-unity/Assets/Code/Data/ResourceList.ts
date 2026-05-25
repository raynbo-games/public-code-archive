export enum ResourceType {
    Rock,
    Tree,
    PalmTree,
}

export type Resource = {
    key: ResourceType,
    prefabPath: string,
    maxHits: number;
    respawnTime: number,
    resourceMultiplier: number;
}

export const ResourceList: Resource[] = [
    {
        key: ResourceType.Rock,
        prefabPath: "Assets/Resources/Resources/Rock.prefab",
        maxHits: 8,
        respawnTime: 120,
        resourceMultiplier: 1,
    },
    {
        key: ResourceType.Tree,
        prefabPath: "Assets/Resources/Resources/Tree.prefab",
        maxHits: 10,
        respawnTime: 120,
        resourceMultiplier: 1,
    },
    {
        key: ResourceType.PalmTree,
        prefabPath: "Assets/Resources/Resources/PalmTree.prefab",
        maxHits: 6,
        respawnTime: 120,
        resourceMultiplier: 1,
    },
]