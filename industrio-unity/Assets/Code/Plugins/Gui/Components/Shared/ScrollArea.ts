import { Mouse } from "@Easy/Core/Shared/UserInput";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import { Signal } from "@Easy/Core/Shared/Util/Signal";

@AirshipComponentMenu("Industrio/Gui/Shared/Scroll Area")
export default class ScrollArea extends AirshipBehaviour {
    public sensitivity: number = 1;
    public viewport: RectTransform;
    public content: RectTransform;
    public onScroll = new  Signal<number>();

    private lastPosition: Vector2 | undefined = undefined;
    private bin = new Bin();
    private offsetY: number = 0;
    private isHovered = false;

    protected Awake(): void {
        if ($SERVER) return;
        this.offsetY = this.content.transform.position.y;
        const scale = this.gameObject.GetComponentInParent<Canvas>()?.scaleFactor ?? 1;
        this.onScroll.Connect((deltaY) => {
            if (deltaY === 0) return;
            this.content.position = new Vector3(
                this.content.position.x,
                math.clamp(this.content.position.y + deltaY, this.offsetY, this.offsetY + math.max(0, (this.content.rect.height - this.viewport.rect.height) * scale)),
                this.content.position.z
            );
        });
    }

    protected Update(): void {
        if (!this.isHovered && !CanvasAPI.IsPointerOverTarget(this.viewport.gameObject)) return;
        else if (!CanvasAPI.IsPointerOverTarget(this.viewport.gameObject)) return this.bin.Clean();

        if (!this.isHovered) {
            this.bin.Add(() => this.isHovered = false);
            this.bin.Add(Mouse.onScrolled.Connect((scroll) => {
                this.onScroll.Fire(-(scroll.delta * this.sensitivity));
            }));
        }

        this.isHovered = true;

        let position: Vector2 | undefined = undefined;
        if (Mouse.isLeftDown) position = Mouse.position;
        if (Input.touchCount > 0) position = Input.GetTouch(0).position;

        if (!this.lastPosition && !position) return;
        else if (!position) return this.bin.Clean();

        if (this.lastPosition) {
            const deltaY = position.sub(this.lastPosition).y;
            this.onScroll.Fire(deltaY);
        } else this.bin.Add(() => this.lastPosition = undefined);

        this.lastPosition = position;
    }

    protected OnDestroy(): void {
        if ($SERVER) return;
        this.bin.Clean();
    }
}