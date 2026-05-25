import { Airship } from "@Easy/Core/Shared/Airship";
import { RoundStats } from "Code/GameManager/RoundStats";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Leaderboard Row Gui")
export default class LeaderboardRowGui extends AirshipBehaviour {
    public avatarImage: RawImage;
    public usernameText: TMP_Text;
    public killsText: TMP_Text;
    public deathsText: TMP_Text;
    public statusText: TMP_Text;

    public Display(result: RoundStats): void {
        const player = Airship.Players.FindByUserId(result.userId);
        if (!player) {
            Destroy(this.gameObject);
            return;
        }
        const res = Airship.Players.GetProfilePictureAsync(player.userId).await();
        if (res[0]) this.avatarImage.texture = res[1];
        this.usernameText.text = player.username;
        this.killsText.text = `Kills: ${result.kills}`;
        this.deathsText.text = `Deaths: ${result.deaths}`;
        this.statusText.text = result.afk ? "AFK" : result.survived ? "Survived" : "Died";
    }
}