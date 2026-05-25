import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import PlayerGui, { IMenu } from "./PlayerGui";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Task Gui")
export default class TaskGui extends AirshipBehaviour implements IMenu {
    public closeButton: GameObject;
    public titleText: TMP_Text;
    public descriptionText: TMP_Text;
    public statusText: TMP_Text;
    
    private bin = new Bin();

    @Client()
    public Initialize(): void {
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.closeButton, () => this.Shutdown()));
        this.gameObject.SetActive(true);
    }

    @Client()
    public LoadTask(title: string, description: string, status: string): void {
        this.titleText.text = title;
        this.descriptionText.text = description;
        this.statusText.text = status;
    }

    @Client()
    public Shutdown(): void {
        this.bin.Clean();
        this.gameObject.SetActive(false);
    }
}