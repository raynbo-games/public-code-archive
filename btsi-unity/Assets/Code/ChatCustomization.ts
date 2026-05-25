import { Airship } from "@Easy/Core/Shared/Airship";
import { ColorUtil } from "@Easy/Core/Shared/Util/ColorUtil";
import PlayerManager from "./PlayerManager/PlayerManager";
import { AuthLevel } from "./AuthLevel";
import SystemManager, { Logger } from "./SystemManager/SystemManager";

@AirshipComponentMenu("Survival Island/Singletons/Chat Customization")
export default class ChatCustomization extends AirshipSingleton {
    public logger: Logger;
    public override Start(): void {
        if (!$SERVER) return;
        this.logger = SystemManager.Get().CreateLogger("Chat");
        Airship.Chat.onChatMessage.Connect((event) => {
            const sender = event.messager;

            const level = PlayerManager.Get().GetPlayerDataValue(sender.userId, "authLevel");

            let nametag = "";

            switch (level) {
                case AuthLevel.Tester:
                    nametag += ColorUtil.ColoredText(Color.cyan, "[TESTER]");
                    break;
                case AuthLevel.Admin:
                    nametag += ColorUtil.ColoredText(Color.red, "[ADMIN]");
                    break;
                case AuthLevel.Developer:
                    nametag += ColorUtil.ColoredText(Color.green, "[DEVELOPER]");
                    break;
                case AuthLevel.Owner:
                    nametag += ColorUtil.ColoredText(Color.magenta, "[OWNER]");
                    break;
                default:
                    break;
            }

            
            nametag += ` ${sender.username}: `;
            event.nametag = nametag;

            this.logger.Send(`${event.nametag}${event.message}`);
        });
    };
};