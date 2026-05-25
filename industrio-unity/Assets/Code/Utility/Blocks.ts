import { GameLayer } from "@Easy/Core/Shared/Util/Layer";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import CollisionComponent from "Code/Components/CollisionComponent";
import GhostComponent from "Code/Components/GhostComponent";
import GameManager from "Code/GameManager/GameManager";
import { FlipUtil } from "./FlipUtil";
import { PlacedBlockData } from "Code/Plugins/Sector/VoxelZone/Util";

/**
 * Removes all colliders from a model and all of its children
 * @param model The model to remove colliders for
 * @returns The model
 */
export function RemoveColliders(model: GameObject): GameObject {
    model.GetComponentsInChildren<Collider>().forEach((collider) => Destroy(collider));
    return model;
}

export function SetLayer(model: GameObject, layer: number): GameObject {
    model.layer = layer;
    model.transform.GetDescendants().forEach((obj) => obj.gameObject.layer = layer);
    return model;
}

/**
 * Sets a material to transparent
 * @param material The material to modify
 */
export function ChangeMaterialToTransparent(material: Material): void {
    material.SetFloat("_Surface", 1);
    material.SetFloat("_Blend", 0);
    material.SetInt("_SrcBlend", BlendMode.SrcAlpha);
    material.SetInt("_DstBlend", BlendMode.OneMinusSrcAlpha);
    material.SetInt("_ZWrite", 0);
    material.DisableKeyword("_SURFACE_TYPE_OPAQUE");
    material.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
    material.renderQueue = 3000;
}

/**
 * Sets a material to opaque
 * @param material The material to modify
 */
export function ChangeMaterialToOpaque(material: Material): void {
    material.SetFloat("_Surface", 0);
    material.SetInt("_SrcBlend", BlendMode.One);
    material.SetInt("_DstBlend", BlendMode.Zero);
    material.SetInt("_ZWrite", 1);
    material.DisableKeyword("_SURFACE_TYPE_TRANSPARENT");
    material.EnableKeyword("_SURFACE_TYPE_OPAQUE");
    material.renderQueue = 2000;
}

/**
 * Changes the alpha of a model and all of its children
 * @param model The model to change alpha for
 * @param alpha The alpha to apply
 * @returns The model
 */
export function SetAlpha(model: GameObject, alpha: number): GameObject {
    model.GetComponentsInChildren<Renderer>().forEach((renderer) => {
        renderer.shadowCastingMode = ShadowCastingMode.Off;
        ChangeMaterialToTransparent(renderer.material);
        renderer.material.color = new Color(
        renderer.material.color.r,
        renderer.material.color.g,
        renderer.material.color.b,
        alpha / 255
    )});
    return model;
}

/**
 * Changes the material of a model and all of its children to selector
 * @param model The model to set to a selector material
 * @param color The color for the selector
 * @returns The model
 */
export function SetSelectorMaterial(model: GameObject, color: Color): GameObject {
    const material = GameManager.Get().misc.SelectorMaterial;
    model.GetComponentsInChildren<Renderer>().forEach((renderer) => {
        renderer.material = material
        renderer.material.color = new Color(color.r, color.g, color.b, material.color.a)
    });
    return model;
}

/**
 * Creates a ghost for a model template
 * @param model The model template to create a ghost for
 * @returns The new ghost
 */
export function CreateGhostBlock(model: GameObject, parent: Transform, position: Vector3, rotation: Quaternion): GameObject {
    const ghost = Instantiate(model, GameManager.Get().gameObject.transform);
    ghost.GetComponentsInChildren<MeshCollider>().forEach((c) => Destroy(c));
    ghost.GetComponentsInChildren<BoxCollider>().forEach((c) => c.size = c.size.mul(0.95));
    ghost.name = `${model.name} Ghost`;
    SetAlpha(ghost, 100);
    ghost.layer = GameLayer.GAMELAYER_10;
    ghost.transform.GetDescendants().forEach((d) => d.gameObject.layer = GameLayer.GAMELAYER_10);
    const rig = ghost.AddComponent<Rigidbody>();
    rig.constraints = RigidbodyConstraints.FreezeAll;
    ghost.AddAirshipComponent<GhostComponent>();
    ghost.transform.rotation = Quaternion.identity;
    ghost.transform.parent = parent;
    if (position) ghost.transform.position = position.add(new Vector3(0.5, 0.5, 0.5));
    if (rotation) ghost.transform.rotation = rotation;
    return ghost;
}


export function CheckColliderBlock(placedBlock: PlacedBlockData, ignorePosition?: Vector3): boolean {
    if (!placedBlock.block.prefab) return true;
    const collider = Instantiate(placedBlock.block.prefab, GameManager.Get().gameObject.transform);
    collider.GetComponentsInChildren<MeshCollider>().forEach((c) => Destroy(c));
    collider.GetComponentsInChildren<BoxCollider>().forEach((c) => c.size = c.size.mul(0.95));
    SetAlpha(collider, 0);
    SetLayer(collider, GameLayer.GAMELAYER_10);
    const rig = collider.AddComponent<Rigidbody>();
    rig.constraints = RigidbodyConstraints.FreezeAll;
    collider.transform.position = placedBlock.position.add(new Vector3(0.5, 0.5, 0.5));
    collider.transform.rotation = FlipUtil.GetRotationFromFlipBits(placedBlock.rotation ?? 0);
    const component = collider.AddAirshipComponent<CollisionComponent>();
    component.ignorePosition = ignorePosition?.add(new Vector3(0.5, 0.5, 0.5));
    for (let i = 0; i < 3; i++) WaitFrame();
    const triggered = component.collisions > 0;
    Destroy(collider);
    return !triggered;
}

/**
 * Creates a single mesh selector for for a model template
 * @param model The model template to create a selector for
 * @returns The new selector
 */
export function CreateBlockSelector(target: PlacedBlockData, parent: Transform, mode: "Target" | "Collision"): GameObject {
    const selector = Instantiate(target.block.prefab!, GameManager.Get().gameObject.transform);
    selector.GetAirshipComponentsInChildren<AirshipBehaviour>().forEach((c) => c.enabled = false);
    const size = selector.transform.lossyScale;
    const scale = selector.transform.localScale.mul(new Vector3(1 + 0.001 / size.x, 1 + 0.001 / size.y, 1 + 0.001 / size.z));
    selector.transform.localScale = scale;
    RemoveColliders(selector);
    SetSelectorMaterial(selector, mode === "Collision" ? new Color(1, 0, 0) : mode === "Target" ? new Color(1, 1, 1) : new Color(0, 0, 0));
    selector.transform.parent = parent;
    selector.transform.position = target.position.add(new Vector3(0.5, 0.5, 0.5));
    selector.transform.rotation = FlipUtil.GetRotationFromFlipBits(target.rotation);
    return selector;
}

export function GetBlockPrefabRoot(obj: GameObject): GameObject | undefined {
    let current = obj.transform;

    while (current) {
        if (current.gameObject.name.includes("Prefab(Clone)") || current.gameObject.name.includes("Prefab.Side(Clone)")) {
            return current.gameObject;
        }
        current = current.parent;
    }

    return undefined;
}

export function GetGhostRoot(obj: GameObject): GameObject | undefined {
    let current = obj.transform;

    while (current) {
        if (current.gameObject.GetAirshipComponent<GhostComponent>() || current.gameObject.GetAirshipComponent<CollisionComponent>()) {
            return current.gameObject;
        }
        current = current.parent;
    }

    return undefined;
}

export function GetPrefabTimeout(world: VoxelWorld, position: Vector3, timeout: number = 5): GameObject {
    const time = os.time() + timeout;
    let block: GameObject | undefined = undefined!;
    while (!block && os.time() < time) {
        block = world.GetPrefabAt(position);
        WaitFrame();
    }
    if (!block) throw `Could not get prefab at ${position} in ${timeout} seconds`;
    return block
}