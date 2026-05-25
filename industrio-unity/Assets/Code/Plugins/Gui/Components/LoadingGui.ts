import { MiscData } from "Code/Data/Build/MiscData";
import StatusBarGui from "./Shared/StatusBarGui";
import { GameInfo } from "Code/Data/Build/GameInfo";

@AirshipComponentMenu("Industrio/Gui/Loading Gui")
export default class LoadingGui extends AirshipBehaviour {
    public statusBar: StatusBarGui;
    public gameNameText: TMP_Text;
    public versionText: TMP_Text;
    public tipText: TMP_Text;
    public tipNumberText: TMP_Text;
    public actionText: TMP_Text;

    @Client()
    public Initialize(status: string, percentage: number, actionText: string): void {
        const tip = new Random().PickItem(MiscData.Tips);
        this.tipText.text = tip[0];
        this.tipNumberText.text = `${GameInfo.Name} Tip No. ${tip[1] + 1}`;
        this.actionText.text = actionText;
        this.versionText.text = GameInfo.VersionText;
        this.gameNameText.text = GameInfo.Name;
        this.statusBar.Initialize(status, 0);
        this.statusBar.QueueUpdate(status, percentage);
    }

    @Client()
    public UpdateStatus(status: string, percentage: number): void {
        this.statusBar.QueueUpdate(status, percentage);
    }
}