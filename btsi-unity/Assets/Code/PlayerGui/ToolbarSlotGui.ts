import { Airship } from "@Easy/Core/Shared/Airship";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import PlayerActionManager, { ToolbarSlotType } from "Code/PlayerActionManager/PlayerActionManager";
import ToolbarGui from "./ToolbarGui";
import PlayerGui from "./PlayerGui";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Toolbar Slot Gui")
export default class ToolbarSlotGui extends AirshipBehaviour {
    public keybindText: TMP_Text;
    public slotType: ToolbarSlotType;
    public background: GameObject;
    
    private toolbar: ToolbarGui;
    private bin = new Bin();

    @Client()
    public Initialize(toolbar: ToolbarGui): void {
        this.toolbar = toolbar;
        this.bin.Add(Airship.Input.ObserveKeybind(this.slotType, (action) => {
            this.keybindText.text = action.binding.GetDisplayName() ?? "N/A";
        }));

        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.background, () => this.Toggle()));
        WaitFrame();
        this.bin.Add(Airship.Input.OnDown(this.slotType).Connect(() => this.Toggle()));
    }

    @Client()
    public Toggle(): void {
        if (this.toolbar.activeSlot === this) this.Deactivate();
        else this.Activate();
    }

    @Client()
    public Activate(): void {
        if (PlayerGui.Get().activeToolbar !== this.toolbar) return;
        this.toolbar.activeSlot?.Deactivate();
        PlayerActionManager.Get().activeToolbarSlot = this.slotType;
        this.toolbar.activeSlot = this;
        this.background.transform.localScale = new Vector3(0.9, 0.9, 1);
        PlayerActionManager.Get().SwitchActiveToolbarSlot(this.slotType, true);
    }

    @Client()
    public Deactivate(): void {
        PlayerActionManager.Get().activeToolbarSlot = undefined;
        this.toolbar.activeSlot = undefined;
        this.background.transform.localScale = new Vector3(1, 1, 1);
        PlayerActionManager.Get().SwitchActiveToolbarSlot(this.slotType, false);
    }

    @Client()
    public Shutdown(): void {
        this.bin.Clean();
    }
}