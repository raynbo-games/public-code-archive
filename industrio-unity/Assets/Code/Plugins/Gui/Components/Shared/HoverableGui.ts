import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI, HoverState, PointerDirection } from "@Easy/Core/Shared/Util/CanvasAPI";

@AirshipComponentMenu("Industrio/Gui/Shared/Hoverable Gui")
export default class HoverableGui extends AirshipBehaviour {
    public element: GameObject;
    public image: RawImage;
    public hoveredColor: Color;
    public selectedColor: Color;
    private isManualSelected = false;

    private bin = new Bin();
    private defaultColor: Color;

    protected Awake(): void {
        this.defaultColor = this.image.color;
        const hoveredBin = this.bin.Extend();
        this.bin.AddEngineEventConnection(CanvasAPI.OnHoverEvent(this.element, (state) => {
            if (this.isManualSelected) return;
            if (state === HoverState.ENTER) {
                this.image.color = this.hoveredColor;
                this.bin.AddEngineEventConnection(CanvasAPI.OnPointerEvent(this.element, (state) => {
                    if (state === PointerDirection.DOWN) this.image.color = this.selectedColor;
                    if (state === PointerDirection.UP) this.image.color = this.hoveredColor;
                }));
            }
            if (state === HoverState.EXIT) {
                hoveredBin.Clean();
                this.image.color = this.defaultColor;
            }
        }));
    }

    protected OnDestroy(): void {
        this.bin.Clean();
    }

    public Select(): void {
        this.isManualSelected = true;
        this.image.color = this.selectedColor;
    }

    public Unselect(): void {
        this.image.color = this.defaultColor;
        this.isManualSelected = false;
    }
}