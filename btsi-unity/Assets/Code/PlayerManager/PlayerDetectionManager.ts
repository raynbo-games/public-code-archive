import { Game } from "@Easy/Core/Shared/Game";
import { Player } from "@Easy/Core/Shared/Player/Player";
import PlayerActions from "Code/PlayerActionManager/PlayerActions";
import PlayerManager from "./PlayerManager";
import SystemManager, { Logger } from "Code/SystemManager/SystemManager";

@AirshipComponentMenu("Survival Island/Singletons/Player Detection Manager")
export default class PlayerDetectionManager extends AirshipSingleton {
    private static maxIdleTime: number = 5;
    public afkPlayers: Player[] = [];
    private players = new Map<Player, number>();

    public logger: Logger;

    protected Awake(): void {
        if ($CLIENT) return;
        this.logger = SystemManager.Get().CreateLogger("PlayerDetection");
        PlayerActions.onPlayersChanged.Connect((player, state) => {
            if (!state) return this.RemovePlayer(player);
            else this.AddPlayer(player);
            PlayerActions.GetPlayer(player).Connect("All", (action) => {
                this.logger.Send(`${player.username} has triggered action: ${action}`);
                this.SetActive(player);
            });
        });
    }

    @Server()
    private AddPlayer(player: Player): void {
        this.players.set(player, DateTime.now().TimestampMilliseconds);
        this.logger.Send(`Added: ${player.username}`);
    }

    @Server()
    private RemovePlayer(player: Player): void {
        this.players.delete(player);
        this.logger.Send(`Removed: ${player.username}`);
    }
    
    @Server()
    private SetActive(player: Player): void {
        if (this.afkPlayers.includes(player)) {
            Game.BroadcastMessage(`${player.username} is no longer AFK`);
            this.afkPlayers.remove(this.afkPlayers.indexOf(player));
            const afkTime = (DateTime.now().TimestampMilliseconds - this.players.get(player)!) / 60000;
            PlayerManager.Get().UpdatePlayerDataValue(player.userId, "playtime", (t) => t - afkTime);
            this.logger.Send(`Player is no longer afk after ${math.round(afkTime)} mins: ${player.username}`);
        }
        this.players.set(player, DateTime.now().TimestampMilliseconds);
    }

    @Server()
    public GetPlayerActive(player: Player): boolean {
        const last = this.players.get(player);
        if (!last || last + PlayerDetectionManager.maxIdleTime * 60000 > DateTime.now().TimestampMilliseconds) return false;
        return true;
    }
    
    public Update(dt: number): void {
        this.players.forEach((last, player) => {
            if (this.afkPlayers.includes(player)) return;
            if (last + PlayerDetectionManager.maxIdleTime * 60000 > DateTime.now().TimestampMilliseconds) return;
            Game.BroadcastMessage(`${player.username} is now AFK`);
            this.logger.Send(`Player is now AFK: ${player.username}`);
            this.afkPlayers.push(player);
        });
    }
}