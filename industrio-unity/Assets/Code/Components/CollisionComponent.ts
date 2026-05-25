import { GetBlockPrefabRoot, GetGhostRoot } from "Code/Utility/Blocks";

@AirshipComponentMenu("Industrio/Components/Collision Component")
export default class CollisionComponent extends AirshipBehaviour {
    public collisions: number = 0;
    public ignorePosition?: Vector3;

	protected OnTriggerEnter(collider: Collider): void {
        if (GetGhostRoot(collider.gameObject)) return;
        const root = GetBlockPrefabRoot(collider.gameObject);
        if (!root || (root.transform.position !== this.ignorePosition?.add(new Vector3(0.5, 0.5, 0.5)) && collider.gameObject.transform.position !== this.ignorePosition?.add(new Vector3(0.5, 0.5, 0.5)))) {
            this.collisions += 1;
        }
    }
}