import { Player } from "@Easy/Core/Shared/Player/Player";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { Signal } from "@Easy/Core/Shared/Util/Signal";

export type PlayerAction = 
    "HitBot" | 
    "KillBot" | 
    "HitResource" | 
    "BreakResource" | 
    "DeleteBlock" | 
    "PlaceBlock" | 
    "Heal" |
    "BuyItem" |
    "EquipItem";

export default class PlayerActions {
    public static players = new Map<Player, PlayerActions>();
    public static onPlayersChanged = new Signal<[Player, boolean]>();
    public static AddPlayer(player: Player): void {
        if (this.players.get(player)) throw error(`Cannot add. A player action set already exists for user: ${player.username}`);
        this.players.set(player, new PlayerActions());
        this.onPlayersChanged.Fire(player, true);
    }

    public static RemovePlayer(player: Player): void {
        const actions = this.players.get(player);
        if (!actions) throw error(`Cannot remove. A player action doe not exist for user: ${player.username}`);
        actions.Destroy();
        this.onPlayersChanged.Fire(player, false);
        this.players.delete(player);
    }

    public static GetPlayer(player: Player): PlayerActions {
        const actions = this.players.get(player);
        if (!actions) throw error(`Cannot get. A player action doe not exist for user: ${player.username}`);
        return actions;
    }

    private onAction = new Signal<PlayerAction>();

    private bin = new Bin();

    public Destroy(): void {
        this.bin.Clean();
    }

    private Wrap(action: PlayerAction | "All", func: (action: PlayerAction) => void): (_action: PlayerAction) => boolean {
        return (_action: PlayerAction) => {
            if (_action !== action && action !== "All") return false;
            func(_action);
            return true;
        }
    }

    public Connect(action: PlayerAction | "All", func: (action: PlayerAction) => void): () => void {
        const conn = this.onAction.Connect((_action) => this.Wrap(action, func)(_action));
        this.bin.Add(conn);
        return conn;
    }

    public Once(action: PlayerAction | "All", func: (action: PlayerAction) => void): () => void {
        const conn = this.onAction.Connect((_action) => {
            if (this.Wrap(action, func)(_action)) conn();
        });
        this.bin.Add(conn);
        return conn;
    }

    public Fire(action: PlayerAction): void {
        this.onAction.Fire(action);
    }
}