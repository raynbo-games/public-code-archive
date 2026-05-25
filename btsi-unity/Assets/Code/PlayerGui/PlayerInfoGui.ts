import { Game } from "@Easy/Core/Shared/Game";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import PlayerManager from "Code/PlayerManager/PlayerManager";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Player Info Gui")
export default class PlayerInfoGui extends AirshipBehaviour {
    public gemsText: TMP_Text;
    public levelText: TMP_Text;
    public resourcesText: TMP_Text;

    private bin = new Bin();

    @Client()
    public Initialize(): void {
        this.bin.Add(PlayerManager.Get().localPlayerDataUpdated.Connect((key, value) => {
            switch (key) {
                case "gems":
                    this.gemsText.text = `${value}`;
                    break;
                case "resources":
                    this.resourcesText.text = `${value}`;
                    break;
                case "level":
                    this.levelText.text = `${value}`;
                    break;
                default:
                    break;
            }
        }));
        const data = PlayerManager.Get().GetPlayerData(Game.localPlayer.userId);
        if (!data) throw error("Could not load player info gui from data!");
        this.gemsText.text = `${data.gems}`;
        this.resourcesText.text = `${data.resources}`;
        this.levelText.text = `${data.level}`;
        this.gameObject.SetActive(true);
    }

    @Client()
    public Shutdown(): void {
        this.bin.Clean();
        this.gameObject.SetActive(false);
    }
}