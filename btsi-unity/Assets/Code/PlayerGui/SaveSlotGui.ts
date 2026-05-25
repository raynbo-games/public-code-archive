import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import PlotManager from "Code/Plot/PlotManager";
import PlayerGui from "./PlayerGui";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Save Slot Gui")
export default class SaveSlotGui extends AirshipBehaviour {
    public saveName: TMP_Text;
    public blockCount: TMP_Text;
    public value: TMP_Text;

    public loadButton: GameObject;
    public saveButton: GameObject;

    private bin = new Bin();

    @Client()
    public Initialize(name: string, blockCount: number, value: number): void {
        this.saveName.text = `Save: #${name}`;
        this.blockCount.text = `Blocks: ${blockCount}`;
        this.value.text = `Value: ${value}`;

        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.loadButton, () => {
            PlotManager.Get().load.client.FireServer(name);
            PlayerGui.Get().Reset();
        }));

        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.saveButton, () => {
            PlotManager.Get().save.client.FireServer(name);
            PlayerGui.Get().Reset();
        }));
    }

    protected OnDestroy(): void {
        this.bin.Clean();
    }
}