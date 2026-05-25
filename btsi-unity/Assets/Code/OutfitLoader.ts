import { Airship, Platform } from "@Easy/Core/Shared/Airship";
import Character from "@Easy/Core/Shared/Character/Character";
import { Game } from "@Easy/Core/Shared/Game";
import { GameCoordinatorUsers } from "@Easy/Core/Shared/TypePackages/game-coordinator-types";
import { ColorUtil } from "@Easy/Core/Shared/Util/ColorUtil";

@AirshipComponentMenu("Survival Island/Behaviors/Outfit Loader")
export default class OutfitLoader extends AirshipBehaviour {
    @Tooltip("Outfit belonging to this username will be loaded onto the character.")
    public username: string;

    public static users = new Map<string, GameCoordinatorUsers.PublicUser>();

    override async Start() {
        if (!Game.IsClient()) return;

        const accBuilder = this.gameObject.GetComponent<AccessoryBuilder>();
        if (!accBuilder) {
            Debug.LogError("Missing Accessory Builder.");
            return;
        }

        let user = OutfitLoader.users.get(this.username);
        if (!user) {
            user = await Platform.Client.User.GetUserByUsername(this.username);
            if (!user) {
                Debug.LogError("Unknown username: " + this.username);
                return;
            }
            OutfitLoader.users.set(this.username, user);
        }

        const outfit = await Airship.Avatar.GetUserEquippedOutfitDto(user.uid);
        if (outfit) {
            Airship.Avatar.LoadOutfit(accBuilder, outfit);
        }
    }
}