import { Airship, Platform } from "@Easy/Core/Shared/Airship";
import ContainerPlugin from "Code/Plugins/Containers/ContainerPlugin";
import { ContainerKeyGroup } from "Code/Utility/ContainerKeyGroup";
import { SectorArea } from "../SectorType";
import { PlayerZonePluginContainer, PlayerZonePluginContainerData } from "./PlayerZonePluginContainer";
import SectorPlugin from "../SectorPlugin";
import { ConditionalPluginMethod } from "Code/Utility/Decorators";
import { Game } from "@Easy/Core/Shared/Game";
import VoxelZonePlugin from "../VoxelZone/VoxelZonePlugin";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { ZoneAuthActions } from "../Zone/ZoneAuth";

export default class PlayerZonePlugin extends VoxelZonePlugin<PlayerZonePluginContainerData, PlayerZonePluginContainer> {
    /**Not in use after initialization */
    private initializeData?: { guid?: string, ownerId?: string, container?: PlayerZonePluginContainer, plugin?: SectorPlugin, number?: number };

    /**Sets the owner of this zone before it initializes */
    public override PreInitialize(sector: SectorPlugin, area: SectorArea, data?: { guid?: string, ownerId?: string, container?: PlayerZonePluginContainer, number?: number }): void {
        super.PreInitialize(sector, area);
        if ($SERVER && !data?.ownerId) return this.logger.Error(`Player zones require an owner id to initialize on server!`);
        this.initializeData = data;
        if ($CLIENT && data?.container !== undefined) this.container = data.container;
        this.sector = sector;
    }

    @ConditionalPluginMethod(Game.IsServer())
    protected InitializeServer(): void {
        const guid = this.initializeData!.guid ?? Guid.NewGuid().ToString();
        this.container = this.GetRef(ContainerPlugin).CreateContainer(PlayerZonePluginContainer, { instanceKey: this.initializeData?.ownerId });
        this.container.SetKey("locationId", this.initializeData?.number ?? 0);
        super.InitializeServer();

        //Loads zone data
        if (!this.initializeData?.guid) {
            this.LoadSaveFromFile(this.component.defaultIndustriaPlayerZoneSave);
            this.container.SetKey("ownerId", this.initializeData!.ownerId!);
            this.container.SetKey("guid", guid);
        } else {
            const key = this.GetSaveKey(guid);
            const lockResult = Platform.Server.DataStore.LockKeyOrStealSafely(key).await();
            if (!lockResult[0]) this.logger.Error(`Cannot unlock zone data for ${guid}`);
            const dataResult = Platform.Server.DataStore.GetKey(key).await();
            if (!dataResult[0]) this.logger.Error(`Cannot get zone data for ${guid}`);
            const save = dataResult[1] as Partial<PlayerZonePluginContainerData>;
            if (save) this.container.ApplyUpdate(save);
            this.LoadSaveFromString(this.container.GetKey("worldSave"));
            this.container.SetKey("worldSave", "");
        }
        this.initializeData = undefined;
    }

    @ConditionalPluginMethod(Game.IsServer())
    public SaveZone(): void {
        this.container.SetKey("worldSave", this.SaveToString());
        const key = this.GetSaveKey(this.container.GetKey("guid"));
        const save = this.container.GetGroupedData(ContainerKeyGroup.Saved);
        let tries = 1;
        let success = false;
        while (tries < 4 && !success) {
            const res = Platform.Server.DataStore.SetKey(key, save).await();
            success = res[0];
            if (!success) this.logger.Error(`COULD NOT SAVE ZONE ON TRY #${tries}: ${res[1]}`, false);
            tries += 1;
        }
        if (!success) this.logger.Error(`ZONE DID NOT SAVE!`);
        Platform.Server.DataStore.UnlockKey(key).await();
    }

    @ConditionalPluginMethod(Game.IsServer())
    public override ShutdownServer(): void {
        this.container.GetKey("auth").forEach((auth, userId) => {
            if (auth.expires) this.container.SetMapKey("auth", userId, undefined);
        });
        this.SaveZone();
        super.ShutdownServer();
    }

    public override IsAuthorized(player: Player, action: ZoneAuthActions): boolean {
        if (this.container.GetKey("ownerId") === player.userId) return true;
        return super.IsAuthorized(player, action);
    }

    public GetPlayers(): Player[] {
        const players: Player[] = this.container.GetKey("visitors").map((id) => Airship.Players.FindByUserId(id)!);
        const owner = this.GetOwnerPlayer();
        if (owner) players.push(owner);
        return players;
    }

    public GetSaveKey(uuid: string): string {
        return `PLAYER_ZONE:${uuid}`;
    }
}