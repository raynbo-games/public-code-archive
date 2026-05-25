import PlayerManager from "Code/PlayerManager/PlayerManager";
import RoundManager from "./RoundManager";
import { RoundPhase } from "./RoundPhase";
import DisasterManager from "./DisasterManager";
import PlayerDetectionManager from "Code/PlayerManager/PlayerDetectionManager";
import { Airship } from "@Easy/Core/Shared/Airship";

export class RoundStats {
    public survived: boolean = true;
    public afk: boolean = false;
    public kills: number = 0;
    public deaths: number = 0;
    public heals: number = 0;
    public disasters: string[] = [];

    public readonly userId: string;
    public constructor(userId: string) {
        this.userId = userId;
    }

    public OnPlayerDeath() {
        if (RoundManager.Get().roundPhase !== RoundPhase.Night) return;
        this.deaths += 1;
        if (this.survived) {
            this.survived = false;
            PlayerManager.Get().UpdatePlayerDataValue(this.userId, "nightsDied", (value) => value + 1);
        }
        PlayerManager.Get().UpdatePlayerDataValue(this.userId, "deaths", (value) => value + 1);
    }

    public OnPlayerKill() {
        if (RoundManager.Get().roundPhase !== RoundPhase.Night) return;
        this.kills += 1;
        PlayerManager.Get().UpdatePlayerDataValue(this.userId, "kills", (value) => value + 1);
    }

    public OnNightEnd() {
        if ($CLIENT) return;
        const player = Airship.Players.FindByUserId(this.userId)!;
        this.afk = PlayerDetectionManager.Get().GetPlayerActive(player);
        if (this.survived && !this.afk) {
            PlayerManager.Get().UpdatePlayerDataValue(this.userId, "nightsSurvived", (value) => value + 1);
            DisasterManager.Get().RewardSurvivor(this.userId);
        }
    }

    public OnNightStart(disasters: string[] = []) {
        this.disasters = disasters;
        this.kills = 0;
        this.deaths = 0;
        this.heals = 0;
        this.afk = false;
        this.survived = true;
    }

    public TryHeal(max: number): boolean {
        if (max < this.heals + 1) return false;
        this.heals += 1;
        return true;
    }
}