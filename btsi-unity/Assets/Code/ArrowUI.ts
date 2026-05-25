import { Game } from "@Easy/Core/Shared/Game";
import ResourceManager from "./Data/ResourceManager";
import QuestManager from "./PlayerActionManager/QuestManager";

@AirshipComponentMenu("Survival Island/Behaviors/Arrow UI")
export default class ArrowUI extends AirshipBehaviour {
    public coreElement: GameObject;
    public targetObject: Transform;
    public arrowParent: Transform;
    private length: number = 0.1;
    private targetPos: Vector3;
    private elements: GameObject[] = [];

    public static Create(target: Vector3): ArrowUI {
        const arrow = Instantiate(ResourceManager.Get().arrowUIPrefab).GetAirshipComponent<ArrowUI>()!;
        arrow.targetObject.parent = QuestManager.Get().gameObject.transform;
        arrow.SetTarget(target);
        return arrow;
    }

    /**Removes all elements and sets the size to 0.1 (only core element) */
    public Reset(): void {
        this.elements.forEach((element) => Destroy(element));
        this.elements.clear();
        this.length = 1;
    }

    /**Adds a single element and pushes it to the list. */
    private AddElement(x: number): GameObject {
        const element = Instantiate(this.coreElement, this.arrowParent);
        this.elements.push(element);
        return element;
    }

    /**
     * Adds many elements and rebuilds the grid.
     * @param count The number of elements to add.
     */
    private AddElements(count: number): void {
        for (let i = 1; i <= count; i++) this.AddElement(i);
    }

    /**
     * Sets the length in meters of the arrow
     * @param length A length that is divisible by 0.1 and greater than 0.1
     */
    public SetLength(length: number): void {
        if (this.length !== 1) this.Reset();
        this.AddElements(length);
        this.length = length;
    }

    /**
     * Draws the display of the arrow.
     * @param from The position that the arrow starts
     */
    private UpdateArrow(from: Vector3): void {
        if (!this.targetPos) return;
        const distance = math.round(from.Distance(this.targetPos));
        if (distance !== this.length) this.SetLength(distance);
        this.gameObject.transform.position = from;
    }

    /**
     * Sets the target of the arrow.
     * @param pos The position that the arrow leads
     */
    public SetTarget(pos: Vector3): void {
        this.targetPos = pos;
        this.targetObject.position = pos;
    }

    public Update(): void {
        const from = Game.localPlayer.character?.movement.GetPosition().add(new Vector3(0, 1, 0));
        if (!from) return;
        this.UpdateArrow(from);
    }
}