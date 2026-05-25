import { Game } from "@Easy/Core/Shared/Game";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import { RoundStats } from "Code/GameManager/RoundStats";
import LeaderboardRowGui from "./LeaderboardRowGui";
import { Mouse } from "@Easy/Core/Shared/UserInput";
import { DisasterList } from "Code/Data/DisasterList";
import PlayerGui, { IMenu } from "./PlayerGui";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Round Results Gui")
export default class RoundResultsGui extends AirshipBehaviour implements IMenu {
    public closeButton: GameObject;
    public statusText: TMP_Text;
    public rewardsText: TMP_Text;
    public leaderboardBin: Transform;
    public leaderboardRowPrefab: GameObject;
    public rows: GameObject[] = [];

    private bin = new Bin();

    @Client()
    public Initialize(results: RoundStats[]): void {
        PlayerGui.Get().Reset();
        const localStats = results.find((stats) => stats.userId === Game.localPlayer.userId);
        if (!localStats) return;
        let gems = 0;
        let xp = 0;
        localStats.disasters.forEach((disasterName) => {
            const disaster = DisasterList.find(d => d.name === disasterName)!;
            if (!disaster) return;
            gems += disaster.gemRewards;
            xp += disaster.xpRewards;
        })
        this.statusText.text = localStats.afk ? "AFK" : localStats.survived ? `You Survived ${localStats.disasters.size()} Disasters` : "You Died";
        this.rewardsText.text = localStats.afk ? "Cannot Earn Rewards While AFK" : localStats.survived ? `Rewards: ${gems} Gems, ${xp} Xp` : `No Rewards`;

        results.sort((stat1, stat2) => stat1.kills > stat2.kills).forEach((stats) => {
            const row = Instantiate(this.leaderboardRowPrefab, this.leaderboardBin);
            const component = row.GetAirshipComponent<LeaderboardRowGui>()!;
            component.Display(stats);
            this.rows.push(row);
        });
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.closeButton, () => this.Shutdown()));
        this.bin.Add(Mouse.AddUnlocker());
        this.gameObject.SetActive(true);
    }

    @Client()
    public Shutdown(): void {
        this.rows.forEach((row) => Destroy(row));
        this.bin.Clean();
        this.gameObject.SetActive(false);
    }
}