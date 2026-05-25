import { AddKeyData } from "Code/Plugins/Containers/Decorators";
import Container from "../Containers/Container";
import { Sector, SectorArea } from "./SectorType";
import GameManager from "Code/GameManager/GameManager";
import { Sync } from "../Containers/Enums";
import { ContainerData } from "../Containers/Types";
import { DebugValues } from "Code/EditorValues";

export class SectorPluginContainerData implements ContainerData {
    @AddKeyData({sync: Sync.ToClient})
    public sector: Sector = DebugValues.Sector.Sector;
    @AddKeyData({sync: Sync.ToClient})
    public area: SectorArea = DebugValues.Sector.Area;
    public isInitialized: boolean = false;
}

export class SectorPluginContainer extends Container<SectorPluginContainerData> {
    public defaultData = new SectorPluginContainerData();

    public ApplyInitialValues(): void {
        const data = GameManager.Get().GetServerData();
        if (!data || data.tags.size() < 2) return;
        this.SetKey("sector", data.tags[0] as Sector);
        this.SetKey("area", data.tags[1] as SectorArea);
    }
}