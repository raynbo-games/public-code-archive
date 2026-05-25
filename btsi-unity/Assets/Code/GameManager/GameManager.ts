import PlayerManager from "Code/PlayerManager/PlayerManager";
import RoundManager from "./RoundManager";
import PlotManager from "Code/Plot/PlotManager";
import { Airship, Platform } from "@Easy/Core/Shared/Airship";
import PlayerGui from "Code/PlayerGui/PlayerGui";
import PlayerActionManager from "Code/PlayerActionManager/PlayerActionManager";
import ResourceManager from "Code/Data/ResourceManager";
import CustomNametag from "@RaynboGames/Core/Code/CustomNametag";
import IsWithinBounds from "@RaynboGames/Core/Code/IsWithinBounds";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { IPlayerSave, PlayerSaveUtility } from "Code/PlayerManager/PlayerSave";
import Leaderboard from "@RaynboGames/Core/Code/Leaderboard";
import PlayerActions from "Code/PlayerActionManager/PlayerActions";
import QuestManager from "Code/PlayerActionManager/QuestManager";
import Door from "Code/Door";
import { NetworkFunction } from "@Easy/Core/Shared/Network/NetworkFunction";
import SystemManager, { Logger } from "../SystemManager/SystemManager";
import { AuthLevel } from "Code/AuthLevel";

@AirshipComponentMenu("Survival Island/Singletons/Game Manager")
export default class GameManager extends AirshipSingleton {
    public tickDelay = 5;
    private time = 0;
    public bounds: Transform;
    public loaded: boolean = false;
    public logger: Logger;

    public data = new Map<Player, IPlayerSave>();

    public clientRequestSaveData = new NetworkFunction<[], [save: IPlayerSave | undefined]>("GameManager.clientRequestSaveData");
    public onPing = new NetworkFunction<[], [number]>("GameManager.onPing");

    public Start(): void {
        this.logger = SystemManager.Get().CreateLogger("Game");
        this.logger.Send("Initializing game");
        if ($CLIENT) PlayerGui.Get().loadingScreenGui.Initialize();
        if ($CLIENT) PlayerGui.Get().loadingScreenGui.UpdateStatus("Loading Resource Manager", 20);
        ResourceManager.Get().Initialize();
        if ($CLIENT) PlayerGui.Get().loadingScreenGui.UpdateStatus("Loading Player Manager", 40);
        PlayerManager.Get().Initialize();
        if ($CLIENT) PlayerGui.Get().loadingScreenGui.UpdateStatus("Loading Plot Manager", 60);
        PlotManager.Get().Initialize();
        if ($CLIENT) PlayerGui.Get().loadingScreenGui.UpdateStatus("Loading Round Manager", 80);
        RoundManager.Get().Initialize();
        if ($CLIENT) PlayerGui.Get().loadingScreenGui.UpdateStatus("Loading Player Action Manager", 100);
        PlayerActionManager.Get().Initialize();

        if ($SERVER) this.StartServer();
        if ($CLIENT) this.StartClient();

        this.loaded = true;
        if ($CLIENT) PlayerGui.Get().loadingScreenGui.EndLoad();
        this.logger.Send("Game initialized");
    }

    public WaitForLoaded(): void {
        while (!this.loaded) task.wait();
    }

    @Client()
    private StartClient(): void {
        CustomNametag.InitializeClient();
    }

    @Server()
    private OnPlayerLeave(player: Player): void {
        this.logger.Send(`${player.username} has left the game.`);
        this.UpdateLeaderboard(player);
        PlayerActions.RemovePlayer(player);
        RoundManager.Get().UnloadClientOnServer(player);
        const playerData = PlayerManager.Get().RemovePlayerData(player.userId);
        const questData = QuestManager.Get().RemovePlayer(player);
        const plotData = PlotManager.Get().UnloadClientOnServer(player);
        const data = this.data.get(player);
        this.data.delete(player);
        if (!data || !playerData || !plotData) {
            PlayerSaveUtility.CleanUp(player.userId);
            return;
        }
        data.plots[data.plotId] = plotData;
        data.quests = questData;
        data.data = playerData;
        PlayerSaveUtility.Set(player.userId, data);
    }

    @Server()
    public UpdateLeaderboard(player: Player): void {
        const authLevel = PlayerManager.Get().GetPlayerDataValue(player.userId, "authLevel");
        if (authLevel > AuthLevel.Tester) return;
        const t = DateTime.now().TimestampSeconds;
        const lastTick = PlayerManager.Get().lastPlaytimeUpdateTimes.get(player.userId) ??  PlayerManager.Get().playerJoinTimes.get(player.userId)!;
        PlayerManager.Get().UpdatePlayerDataValue(player.userId, "playtime", (playtime) => playtime + (t - lastTick) / 60);
        PlayerManager.Get().lastPlaytimeUpdateTimes.set(player.userId, t);
        const playerData = PlayerManager.Get().GetPlayerData(player.userId);
        if (!playerData) return;
        Platform.Server.Leaderboard.Update("BlocksPlaced", {
            [player.userId]: playerData.blocksPlaced,
        });
        Platform.Server.Leaderboard.Update("Kills", {
            [player.userId]: playerData.kills,
        });
        Platform.Server.Leaderboard.Update("Wins", {
            [player.userId]: playerData.nightsSurvived,
        });
        Platform.Server.Leaderboard.Update("ResourcesMined", {
            [player.userId]: playerData.resourcesMined,
        });
        Platform.Server.Leaderboard.Update("Playtime", {
            [player.userId]: playerData.playtime,
        });
    }

    @Server()
    private StartServer(): void {
        Door.InitializeServer();
        Airship.Players.onPlayerDisconnected.Connect((player) => {
            this.OnPlayerLeave(player);
        });

        this.clientRequestSaveData.server.SetCallback((player) => this.data.get(player));

        Airship.Characters.ObserveCharacters((character) => {
            const player = character.player;
            if (!player) return;
            return character.onDeath.Connect(() => {
                character.Despawn();
                RoundManager.Get().GetPlayerRoundStats(player)?.OnPlayerDeath();
                PlotManager.Get().GetPlayerPlot(player)?.SpawnOwner();
            });
        });

        const updateLeaderboardData = () => {
            Airship.Players.GetPlayers().forEach(p => this.UpdateLeaderboard(p))
            task.delay(Leaderboard.leaderboardTickDelay, () => updateLeaderboardData());
        }
        updateLeaderboardData();

        Leaderboard.Initialize();

        this.onPing.server.SetCallback(() => DateTime.now().TimestampMilliseconds);
    }

    protected Update(dt: number): void {
        this.time += dt;
        if (this.time < this.tickDelay) return;
        this.time = 0;

        if ($SERVER) this.UpdateServer();
    }

    @Server()
    private UpdateServer(): void {
        Airship.Characters.GetCharacters().forEach((char) => {
            const pos = char.movement.GetPosition();
            if (!IsWithinBounds(pos, this.bounds.position, this.bounds.localScale)) char.InflictDamage(1000000);
        });
    }
}