import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Discord Button Gui")
export default class ButtonTilt extends AirshipBehaviour {
    public button: GameObject;
    private bin = new Bin();
    @Client()
    override Start(): void {
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.button, () => {
            Application.OpenURL("https://discord.gg/emSDTzNmmw");
        }));
    };

    protected OnDestroy(): void {
        this.bin.Clean();
    }
};