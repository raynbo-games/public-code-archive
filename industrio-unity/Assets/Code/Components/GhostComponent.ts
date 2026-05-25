import { MathUtil } from "@Easy/Core/Shared/Util/MathUtil";
import { PlacedBlockData } from "Code/Plugins/Sector/VoxelZone/Util";
import { CreateBlockSelector, GetGhostRoot } from "Code/Utility/Blocks";

@AirshipComponentMenu("Industrio/Components/Ghost")
export default class GhostComponent extends AirshipBehaviour {
    private static selector: GameObject | undefined = undefined;
    private static triggerCount: number = 0;
    public static isValid: boolean = true;

    public static data: PlacedBlockData | undefined = undefined;
    public static model: GameObject | undefined = undefined;

    public Reset(): void {
        GhostComponent.triggerCount = 0;
        GhostComponent.isValid = true;
        if (GhostComponent.selector) Destroy(GhostComponent.selector);
        GhostComponent.selector = undefined;
    }

    public Awake(): void {
        this.Reset();
    }

    public FixedUpdate(): void {
        if (!GhostComponent.model) return;
        if (GhostComponent.selector && MathUtil.FloorVec(MathUtil.FloorVec(GhostComponent.selector.transform.position)) !== MathUtil.FloorVec(MathUtil.FloorVec(GhostComponent.model.transform.position))) {
            this.Reset();
        }
        if (GhostComponent.selector) GhostComponent.selector.transform.position = GhostComponent.model.transform.position;
    }

	protected OnTriggerEnter(collider: Collider): void {
        if (GetGhostRoot(collider.gameObject)) return;
        if (!GhostComponent.model || !GhostComponent.data) return;
        if (GhostComponent.triggerCount === 0) GhostComponent.selector = CreateBlockSelector(GhostComponent.data, GhostComponent.model.transform, "Collision");
        GhostComponent.triggerCount += 1;
        GhostComponent.isValid = false;
    }

    protected OnTriggerExit(collider: Collider): void {
        if (GetGhostRoot(collider.gameObject)) return;
        if (!GhostComponent.selector) return;
        GhostComponent.triggerCount -=1;
        if (GhostComponent.triggerCount > 0) return;
        this.Reset();
    }
}