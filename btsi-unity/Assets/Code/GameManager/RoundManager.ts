import { RoundPhase } from "./RoundPhase";
import { Game } from "@Easy/Core/Shared/Game";
import { NetworkSignal } from "@Easy/Core/Shared/Network/NetworkSignal";
import { NetworkFunction } from "@Easy/Core/Shared/Network/NetworkFunction";
import { RoundStats } from "./RoundStats";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { Airship } from "@Easy/Core/Shared/Airship";
import BotSpawner from "Code/BotSpawner";
import DisasterManager from "./DisasterManager";
import SoundManager, { SoundType } from "@RaynboGames/Core/Code/SoundManager";
import { Disaster, DisasterList, DisasterWeights } from "Code/Data/DisasterList";
import SystemManager, { Logger } from "../SystemManager/SystemManager";

@AirshipComponentMenu("Survival Island/Singletons/Round Manager")
export default class RoundManager extends AirshipSingleton {
    public phaseLength = 0;

    /**The material for the sky during the day */
    public daySkyMaterial: Material;

    /**The material for the sky during the night */
    public nightSkyMaterial: Material;

    public sun: GameObject;
    public logger: Logger;

    @NonSerialized()
    public dayLength: number = 2;

    @NonSerialized()
    public roundPhase = RoundPhase.None;
    public roundPhaseStartTime: number = DateTime.now().TimestampMilliseconds;

    public roundStats: RoundStats[] = [];

    public roundPhaseChanged = new NetworkSignal<[roundPhase: RoundPhase, roundStart: number, length: number]>("GameManager.roundPhaseChanged");
    private loadClient = new NetworkFunction<[], [roundPhase: RoundPhase, roundStart: number]>("RoundManager.loadClient");
    public displayRoundResults = new NetworkSignal<[RoundStats[]]>("RoundManager.displayRoundResults");

    public Initialize(): void {
        this.logger = SystemManager.Get().CreateLogger("Round");
        if ($SERVER) this.InitializeServer();
        if ($CLIENT) this.InitializeClient();
    }

    @Client()
    private InitializeClient(): void {
        this.roundPhaseChanged.client.OnServerEvent((roundPhase, start, length) => {
            this.phaseLength = length;
            this.UpdateClientRoundPhase(roundPhase, start);
        })
        this.UpdateClientRoundPhase(...this.loadClient.client.FireServer());
    }

    @Server()
    private InitializeServer(): void {
        this.loadClient.server.SetCallback((player) => this.LoadClientOnServer(player));
        this.NextRoundPhase();
    }

    @Server()
    private LoadClientOnServer(player: Player): [RoundPhase, number] {
        this.roundStats.push(new RoundStats(player.userId));
        BotSpawner.InitializeNewPlayer(player);
        return [this.roundPhase, this.roundPhaseStartTime];
    }

    @Server()
    public UnloadClientOnServer(player: Player): void {
        this.roundStats = this.roundStats.filter((stats) => stats.userId !== player.userId);
    }

    @Client()
    private UpdateClientRoundPhase(roundPhase: RoundPhase, start: number) {
        this.roundPhase = roundPhase;
        if (this.roundPhase === RoundPhase.Day) {
            RenderSettings.skybox = this.daySkyMaterial;
            this.sun.SetActive(true);
        }
        if (this.roundPhase === RoundPhase.Night) {
            RenderSettings.skybox = this.nightSkyMaterial;
            this.sun.SetActive(false);
        }
        this.roundPhaseStartTime = start;
    }

    @Server()
    public GetPlayerRoundStats(player: Player): RoundStats | undefined {
        return this.roundStats.find((stats) => stats.userId === player.userId);
    }

    @Server()
    public NextRoundPhase(): void {
        this.roundPhaseStartTime = DateTime.now().TimestampMilliseconds;
        if (this.roundPhase === RoundPhase.Day) {
            this.EndDay();
            this.StartNight();
            this.roundPhase = RoundPhase.Night;
        } else if (this.roundPhase === RoundPhase.Night) {
            this.EndNight();
            this.StartDay();
            this.roundPhase = RoundPhase.Day;
        } else if (this.roundPhase === RoundPhase.None) {
            this.StartDay();
            this.roundPhase = RoundPhase.Day;
        } else {
            return;
        }
        this.roundPhaseChanged.server.FireAllClients(this.roundPhase, this.roundPhaseStartTime, this.roundPhase === RoundPhase.Day ? this.dayLength : DisasterManager.Get().currentDisasters.sort((a, b) => a.disaster.length > b.disaster.length)[0]!.disaster.length);
    }

    @Server()
    private StartDay(): void {
        Game.BroadcastMessage("The day has come... Repair your structures!");
        SoundManager.Get().PlayAudioOnLoop("DayAmbient", SoundType.Music, undefined, this.dayLength * 60);
    }

    @Server()
    private EndDay(): void {
        
    }

    @Server()
    private StartNight(disasterOverride: Disaster[] = []): void {
        this.sun.SetActive(false);
        DisasterManager.Get().StartDisasters(disasterOverride);
        this.logger.Send(`Starting night with disasters: ${DisasterManager.Get().currentDisasters.map((disaster) => disaster.disaster.name).join(", ")}`);
        this.roundStats.forEach((stats) => {
            stats.OnNightStart(DisasterManager.Get().currentDisasters.map((disaster) => disaster.disaster.name));
        });
        SoundManager.Get().PlayAudioOnLoop("NightAmbient", SoundType.Music, undefined, DisasterManager.Get().currentDisasters.sort((a, b) => a.disaster.length > b.disaster.length)[0].disaster.length * 60);
    }

    @Server()
    private EndNight(): void {
        this.roundStats.forEach((stats) => {
            stats.OnNightEnd();
        })
        DisasterManager.Get().Stop();
        Airship.Characters.GetCharacters().forEach((char) => {
            char.SetHealth(char.GetMaxHealth());
        })
        BotSpawner.Reset();
        this.displayRoundResults.server.FireAllClients(this.roundStats);
        SoundManager.Get().PlayAudio("Ding", SoundType.Interface);
        this.logger.Send("Night has ended");
    }

    public Update(dt: number): void {
        if ($CLIENT) return;
        if (this.roundPhaseStartTime + (this.roundPhase === RoundPhase.Day ? this.dayLength * 60000 : DisasterManager.Get().currentDisasters.sort((a, b) => a.disaster.length > b.disaster.length)[0]!.disaster.length * 60000) <= DateTime.now().TimestampMilliseconds) {
            this.NextRoundPhase();
            return;
        }
    }

    @Server()
    public StartDisaster(disaster: Disaster): void {
        if (this.roundPhase === RoundPhase.Night) this.NextRoundPhase();
        this.EndDay();
        this.roundPhaseStartTime = DateTime.now().TimestampMilliseconds;
        this.roundPhase = RoundPhase.Night;
        this.StartNight([disaster]);
        this.roundPhaseChanged.server.FireAllClients(this.roundPhase, this.roundPhaseStartTime, DisasterManager.Get().currentDisasters.sort((a, b) => a.disaster.length > b.disaster.length)[0]!.disaster.length);
    }

    @Server()
    public StartDisasters(count: number): void {
        if (this.roundPhase === RoundPhase.Night) this.NextRoundPhase();
        this.EndDay();
        this.roundPhaseStartTime = DateTime.now().TimestampMilliseconds;
        this.roundPhase = RoundPhase.Night;
        const disasters: Disaster[] = [];
        for (let i = 0; i < count; i++) disasters.push(DisasterManager.Get().rng.PickItemWeighted(DisasterList, DisasterWeights)[0]);
        this.StartNight(disasters);
        this.roundPhaseChanged.server.FireAllClients(this.roundPhase, this.roundPhaseStartTime, DisasterManager.Get().currentDisasters.sort((a, b) => a.disaster.length > b.disaster.length)[0]!.disaster.length);
    }
}