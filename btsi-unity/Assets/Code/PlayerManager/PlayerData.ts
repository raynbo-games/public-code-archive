import { Game } from "@Easy/Core/Shared/Game";
import { AuthLevel } from "Code/AuthLevel";

export default class PlayerData {
    public level: number = 0;
    public xp: number = 0;
    public resources: number = 0;
    public gems: number = 0;
    public kills: number = 0;
    public deaths: number = 0;
    public nightsSurvived: number = 0;
    public nightsDied: number = 0;
    public blocksPlaced: number = 0;
    public resourcesMined: number = 0;
    public playtime: number = 0;
    public equippedWeaponItem: string = "Wood Sword";
    public unlockedWeapons: string[] = ["Wood Sword"];
    public equippedHealthItem: string = "Apple";
    public unlockedHealthItems: string[] = ["Apple"];
    public authLevel: AuthLevel = Game.IsEditor() ? AuthLevel.Developer : AuthLevel.None;

    public constructor(overrides?: PlayerData) {
        if (overrides !== undefined) {
            this.level = overrides.level;
            this.xp = overrides.xp;
            this.resources = overrides.resources;
            this.gems = overrides.gems;
            this.kills = overrides.kills;
            this.deaths = overrides.deaths;
            this.nightsSurvived = overrides.nightsSurvived;
            this.nightsDied = overrides.nightsDied;
            this.blocksPlaced = overrides.blocksPlaced;
            this.resourcesMined = overrides.resourcesMined;
            this.equippedWeaponItem = overrides.equippedWeaponItem;
            this.unlockedWeapons = overrides.unlockedWeapons;
            this.equippedHealthItem = overrides.equippedHealthItem;
            this.unlockedHealthItems = overrides.unlockedHealthItems;
            this.playtime = overrides.playtime;
            this.authLevel = overrides.authLevel;
        }
    }
}