import ContainerPlugin from "Code/Plugins/Containers/ContainerPlugin";
import { SectorArea } from "../SectorType";
import SectorPlugin from "../SectorPlugin";
import { ConditionalPluginMethod } from "Code/Utility/Decorators";
import { Game } from "@Easy/Core/Shared/Game";
import VoxelZonePlugin from "../VoxelZone/VoxelZonePlugin";
import { HubZonePluginContainer, HubZonePluginContainerData } from "./HubZonePluginContainer";

export default class HubZonePlugin extends VoxelZonePlugin<HubZonePluginContainerData, HubZonePluginContainer> {
    /**Not in use after initialization */
    private initializeData?: { guid?: string, ownerId?: string, container?: HubZonePluginContainer, plugin?: SectorPlugin, number?: number };

    /**Sets the owner of this zone before it initializes */
    public override PreInitialize(sector: SectorPlugin, area: SectorArea, data?: { guid?: string, ownerId?: string, container?: HubZonePluginContainer, number?: number }): void {
        super.PreInitialize(sector, area);
        this.initializeData = data;
        if ($CLIENT && data?.container !== undefined) this.container = data.container;
        this.sector = sector;
    }

    @ConditionalPluginMethod(Game.IsServer())
    protected InitializeServer(): void {
        this.container = this.GetRef(ContainerPlugin).CreateContainer(HubZonePluginContainer, { instanceKey: this.initializeData?.ownerId });
        this.container.SetKey("locationId", this.initializeData?.number ?? 0);
        super.InitializeServer();
        this.LoadSaveFromFile(this.component.defaultIndustriaHubSave);
        this.initializeData = undefined;
    }
}