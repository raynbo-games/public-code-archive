import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import RoundManager from "Code/GameManager/RoundManager";
import { RoundPhase } from "Code/GameManager/RoundPhase";
import PlayerActionManager from "Code/PlayerActionManager/PlayerActionManager";
import PlayerGui from "./PlayerGui";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Round Gui")
export default class RoundGui extends AirshipBehaviour {
    public roundPhaseText: TMP_Text;
    public homeButton: GameObject;
    public storeButton: GameObject;
    public saveButton: GameObject;

    private bin = new Bin();

    @Client()
    public Initialize(): void {
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.homeButton, () => PlayerActionManager.Get().teleport.client.FireServer("home")));
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.storeButton, () => PlayerActionManager.Get().teleport.client.FireServer("store")));
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.saveButton, () => PlayerGui.Get().saveGui.Initialize()));
        this.gameObject.SetActive(true);
    }

    @Client()
    public Shutdown(): void {
        this.bin.Clean();
        this.gameObject.SetActive(false);
    }

    protected Update(dt: number): void {
        if (!$CLIENT) return;
        const phaseLength = 60 * (RoundManager.Get().roundPhase === RoundPhase.Day ? RoundManager.Get().dayLength : RoundManager.Get().phaseLength);
        const secondsLeft = math.round(phaseLength - math.round((DateTime.now().TimestampMilliseconds - RoundManager.Get().roundPhaseStartTime) / 1000));
        const mins = math.floor(secondsLeft / 60);
        const seconds = secondsLeft - mins * 60;
        this.roundPhaseText.text = `${mins < 10 ? `0${mins}` : mins}:${seconds < 10 ? `0${seconds}` : seconds}`;
    }
}