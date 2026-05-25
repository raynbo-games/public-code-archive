import PlayerData from "./PlayerData";
import { Signal } from "@Easy/Core/Shared/Util/Signal";
import { Game } from "@Easy/Core/Shared/Game";
import { NetworkSignal } from "@Easy/Core/Shared/Network/NetworkSignal";
import { NetworkFunction } from "@Easy/Core/Shared/Network/NetworkFunction";
import { PlayerLevels } from "../Data/PlayerLevels";
import { PlayerSaveUtility } from "Code/PlayerManager/PlayerSave";
import GameManager from "Code/GameManager/GameManager";
import SoundManager, { SoundType } from "@RaynboGames/Core/Code/SoundManager";
import PlayerActions from "Code/PlayerActionManager/PlayerActions";
import QuestManager from "Code/PlayerActionManager/QuestManager";

@AirshipComponentMenu("Survival Island/Singletons/Player Manager")
export default class PlayerManager extends AirshipSingleton {
    private playerData = new Map<string, PlayerData>();
    public playerJoinTimes = new Map<string, number>();
    public lastPlaytimeUpdateTimes = new Map<string, number>();
    private playerDataAdded = new NetworkSignal<[string, PlayerData]>("PlayerManager.playerDataAdded");
    private playerDataUpdated = new NetworkSignal<[string, keyof PlayerData, PlayerData[keyof PlayerData]]>("PlayerManager.playerDataUpdated");
    public localPlayerDataUpdated = new Signal<[keyof PlayerData, PlayerData[keyof PlayerData]]>();
    private playerDataRemoved = new NetworkSignal<[string]>("PlayerManager.playerDataRemoved");
    private loadClient = new NetworkFunction<[], [Map<string, PlayerData>]>("PlayerManager.loadClient");

    public Initialize(): void {
        if ($SERVER) this.InitializeServer();
        if ($CLIENT) this.InitializeClient();
    }
    
    @Server()
    public InitializeServer(): void {
        this.loadClient.server.SetCallback((player) => {
            PlayerActions.AddPlayer(player);
            const data = PlayerSaveUtility.Get(player.userId, (save) => save);
            if (!data) {
                player.Kick("Unable to load player data");
                throw error("Unable to load player data");
            }
            GameManager.Get().data.set(player, data);
            this.AddPlayerData(player.userId, new PlayerData(data?.data));
            QuestManager.Get().AddPlayer(player, data.quests);
            return this.playerData;
        });
    }
    @Client()
    public InitializeClient(): void {
        this.playerData = this.loadClient.client.FireServer();
        this.playerDataAdded.client.OnServerEvent((userId, data) => this.AddPlayerData(userId, data));
        this.playerDataUpdated.client.OnServerEvent((userId, key, value) => this.SetPlayerDataValue(userId, key, value));
        this.playerDataRemoved.client.OnServerEvent((userId) => this.RemovePlayerData(userId));

        PlayerManager.Get().localPlayerDataUpdated.Connect((key, value) => {
            if (key === "level") SoundManager.Get().PlayAudioClient("Ding", SoundType.Interface);
        })
    }

    public AddPlayerData(userId: string, data: PlayerData) {
        const playerData = new PlayerData(data);
        this.playerData.set(userId, playerData);
        this.playerJoinTimes.set(userId, DateTime.now().TimestampSeconds);
        if ($SERVER) {
            this.playerDataAdded.server.FireAllClients(userId, playerData);
        }
    }

    public RemovePlayerData(userId: string): PlayerData | undefined {
        const data = this.playerData.get(userId);
        if (!data) return;
        this.playerData.delete(userId);
        this.playerJoinTimes.delete(userId);
        if ($SERVER) {
            this.playerDataRemoved.server.FireAllClients(userId);
        }
        return data;
    }

    public SetPlayerDataValue<T extends keyof PlayerData>(userId: string, key: T, value: PlayerData[T]): void {
        const data = this.playerData.get(userId);
        if (!data) throw error(`Player data not found: ${userId}`);
        data[key] = value;

        if ($SERVER) {
            const nextLevel = PlayerLevels.find(l => l.level === data["level"] + 1);
            switch (key) {
                case "xp":
                    
                    if (nextLevel && nextLevel.requiredXp <= data["xp"]) {
                        this.UpdatePlayerDataValue(userId, "level", (level) => level + 1);
                        return this.SetPlayerDataValue(userId, "xp", data["xp"] - nextLevel.requiredXp);
                    }
                    break;
                default:
                    break;
            }

            this.playerDataUpdated.server.FireAllClients(userId, key, data[key]);
        }
        if ($CLIENT) {
            if (userId === Game.localPlayer.userId) this.localPlayerDataUpdated.Fire(key, data[key]);
        }
    }

    public UpdatePlayerDataValue<T extends keyof PlayerData>(userId: string, key: T, func: (oldValue: PlayerData[T]) => PlayerData[T]): void {
        const data = this.playerData.get(userId);
        if (!data) throw error(`Player data not found: ${userId}`);
        this.SetPlayerDataValue(userId, key, func(data[key]));
    }

    public GetPlayerDataValue<T extends keyof PlayerData>(userId: string, key: T): PlayerData[T] {
        const data = this.playerData.get(userId);
        if (!data) throw error(`Player data not found: ${userId}`);
        return data[key];
    }

    public GetPlayerData(userId: string): PlayerData | undefined {
        return this.playerData.get(userId);
    }
}