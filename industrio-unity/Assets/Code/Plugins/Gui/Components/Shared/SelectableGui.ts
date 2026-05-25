import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import { ResizeUIElement } from "./Funcs/ResizeUIElement";
import { Signal } from "@Easy/Core/Shared/Util/Signal";

@AirshipComponentMenu("Industrio/Gui/Shared/Selectable Gui")
export default class SelectableGui extends AirshipBehaviour {
    private bin = new Bin();

    public onSelected = new Signal();
    public onHovered = new Signal<boolean>();
    @NonSerialized()
    public isSelected: boolean = false;
    @NonSerialized()
    public isHovered: boolean = false;
    private sizeFunc: Promise<void> | undefined = undefined;
    private size: Vector3;

    public background: GameObject;

    @Client()
    public Initialize(): void {
        this.size = this.gameObject.transform.localScale;

        let clickable = true;

        this.bin.AddEngineEventConnection(CanvasAPI.OnBeginDragEvent(this.background, () => {
            clickable = false;
        }));
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.background, () => {
            if (clickable) this.onSelected.Fire();
            clickable = true;
        }));

        this.UpdateSize();
    }

    @Client()
    protected OnDestroy(): void {
        this.sizeFunc?.cancel();
        this.bin.Clean();
        this.onHovered.Destroy();
        this.onSelected.Destroy();
    }

    protected Update(): void {
        if (!$CLIENT) return;
        if (CanvasAPI.IsPointerOverTarget(this.background) && !this.isHovered) {
            this.isHovered = true;
            this.UpdateSize();
            this.onHovered.Fire(true);
        } else if (!CanvasAPI.IsPointerOverTarget(this.background) && this.isHovered) {
            this.isHovered = false;
            this.UpdateSize();
            this.onHovered.Fire(false);
        }
    }

    @Client()
    public Select(): void {
        if (this.isSelected) return;
        this.isSelected = true;
        this.UpdateSize();
    }

    @Client()
    public UnSelect(): void {
        if (!this.isSelected) return;
        this.isSelected = false;
        this.UpdateSize();
    }

    @Client()
    public UpdateSize(): void {
        if (this.sizeFunc) this.sizeFunc.cancel();
        let size = this.size;
        if (this.isHovered) size = size.mul(0.95);
        if (this.isSelected) size = size.mul(0.9);
        this.sizeFunc = ResizeUIElement(this.gameObject.GetComponent<RectTransform>()!, size, 0.2);
        this.sizeFunc.done(() => { this.sizeFunc = undefined; });
    }
}