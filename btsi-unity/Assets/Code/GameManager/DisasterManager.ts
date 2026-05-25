import { Game } from "@Easy/Core/Shared/Game";
import ObjectUtils from "@Easy/Core/Shared/Util/ObjectUtils";
import BotSpawner from "Code/BotSpawner";
import { Disaster, DisasterList, DisasterWeights } from "Code/Data/DisasterList";
import PlayerManager from "Code/PlayerManager/PlayerManager";

@AirshipComponentMenu("Survival Island/Singletons/Disaster Manager")
export default class DisasterManager extends AirshipSingleton {
    public disasterDelay: number = 5;
    public currentDisasters: {
        disaster: Disaster,
        data: unknown,
    }[] = [];

    public rng = new Random();

    public lastTick = DateTime.now().TimestampMilliseconds;
    public tick = 250;

    @Server()
    public StartDisasters(overrides: Disaster[] = []): void {
        if (overrides.isEmpty()) overrides.push(this.rng.PickItemWeighted(DisasterList, DisasterWeights)[0]);
        overrides.forEach((disaster) => {
            const data = ObjectUtils.copy(disaster.defaultData as object);
            Game.BroadcastMessage(`A ${disaster.name} is approaching!`);
            disaster?.start(data);
            this.currentDisasters.push({
                disaster: disaster,
                data: data,
            });
        });
    }

    public Update(dt: number): void {
        if ($CLIENT) return;
        this.currentDisasters.forEach((disaster) => disaster.disaster.tick(dt, disaster.data));
        if (this.lastTick + this.tick > DateTime.now().TimestampMilliseconds) return;
        BotSpawner.Tick();
        this.lastTick = DateTime.now().TimestampMilliseconds;
    }

    @Server()
    public Stop(): void {
        this.currentDisasters.forEach((disaster) => disaster.disaster.stop(disaster.data));
        this.currentDisasters.clear();
    }

    @Server()
    public RewardSurvivor(userId: string): void {
        if (this.currentDisasters.isEmpty()) return;
        this.currentDisasters.forEach((disaster) => {
            PlayerManager.Get().UpdatePlayerDataValue(userId, "gems", (value) => value + disaster.disaster.gemRewards);
            PlayerManager.Get().UpdatePlayerDataValue(userId, "xp", (value) => value + disaster.disaster.xpRewards);
        });
    }
}