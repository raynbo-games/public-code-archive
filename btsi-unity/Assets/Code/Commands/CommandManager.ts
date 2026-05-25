import { Airship, Platform } from "@Easy/Core/Shared/Airship";
import { IDCommand } from "./IDCommand";
import { NotifyCommand } from "./NotifyCommand";
import { PingCommand } from "./PingCommand";
import { AuthCommand } from "./AuthCommand";
import { GiveCommand } from "./GiveCommand";
import { NextPhaseCommand } from "./NextPhaseCommand";
import { SpawnCommand } from "./SpawnCommand";
import { ValueCommand } from "./ValueCommand";
import SystemManager, { Logger } from "Code/SystemManager/SystemManager";
import { AuthLevel } from "Code/AuthLevel";
import { Player } from "@Easy/Core/Shared/Player/Player";
import PlayerManager from "Code/PlayerManager/PlayerManager";
import { Game } from "@Easy/Core/Shared/Game";
import Msg from "Code/PlayerGui/Msg";
import { SuggestCommand } from "./SuggestCommand";
import { LogCommand } from "./LogCommand";

@AirshipComponentMenu("Survival Island/Singletons/Command Manager")
export default class CommandManager extends AirshipSingleton {
    public logger: Logger;
    public Awake(): void {
        if ($CLIENT) return;
        this.logger = SystemManager.Get().CreateLogger("Commands");
        Airship.Chat.RegisterCommand(new IDCommand());
        Airship.Chat.RegisterCommand(new NotifyCommand());
        Airship.Chat.RegisterCommand(new PingCommand());
        Airship.Chat.RegisterCommand(new AuthCommand());
        Airship.Chat.RegisterCommand(new GiveCommand());
        Airship.Chat.RegisterCommand(new NextPhaseCommand());
        Airship.Chat.RegisterCommand(new SpawnCommand());
        Airship.Chat.RegisterCommand(new ValueCommand());
        Airship.Chat.RegisterCommand(new SuggestCommand());
        Airship.Chat.RegisterCommand(new LogCommand());
        this.logger.Send(`Registered ${Airship.Chat.GetCommands().size()} commands`);
    }

    @Server()
    public GetPlayerAuth(player: Player): AuthLevel {
        const authLevel = PlayerManager.Get().GetPlayerDataValue(player.userId, "authLevel");
        if (authLevel) return authLevel;

        const role = player.orgRoleName;
        switch (role) {
            case "Tester":
                return AuthLevel.Tester;
            case "Admin":
                return AuthLevel.Admin;
            case "Developer":
                return AuthLevel.Developer;
            case "Owner":
                return AuthLevel.Owner;
            default:
                return AuthLevel.None;
        }
    }

    @Server()
    public GetAuthName(auth: AuthLevel): string {
        switch (auth) {
            case AuthLevel.Tester:
                return "Tester";
            case AuthLevel.Admin:
                return "Admin";
            case AuthLevel.Developer:
                return "Developer";
            case AuthLevel.Owner:
                return "Owner";
            default:
                return "Player";
        }
    }

    @Server()
    public IsAuthorized(player: Player, requiredAuth: AuthLevel): boolean {
        if (this.GetPlayerAuth(player) < requiredAuth) {
            Msg.Send(player, `You cannot use this command! (${this.GetAuthName(requiredAuth)} and above)`);
            return false;
        }
        return true;
    }
}