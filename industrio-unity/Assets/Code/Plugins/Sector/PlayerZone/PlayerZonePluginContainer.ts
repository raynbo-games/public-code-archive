import { ContainerKeyGroup } from "Code/Utility/ContainerKeyGroup";
import { AddKeyData } from "Code/Plugins/Containers/Decorators";
import { SpecialValueType, Sync } from "Code/Plugins/Containers/Enums";
import { ZonePluginContainerData } from "../Zone/ZonePluginContainer";
import { ZonePluginContainer } from "../Zone/ZonePluginContainer";
import { ZoneAuth } from "../Zone/ZoneAuth";

export class PlayerZonePluginContainerData extends ZonePluginContainerData {
    @AddKeyData({sync: Sync.ToClient, specialValueType: SpecialValueType.Map, groups: [ContainerKeyGroup.Saved]})
    public auth: Map<string, ZoneAuth> = new Map<string, ZoneAuth>();
    @AddKeyData({sync: Sync.ToClient, groups: [ContainerKeyGroup.Saved]})
    public dataPack: string = "@Industrio/Default";
    @AddKeyData({sync: Sync.ToClient, groups: [ContainerKeyGroup.Saved]})
    public guid: string = "";
    @AddKeyData({sync: Sync.ToClient, groups: [ContainerKeyGroup.Saved]})
    public ownerId: string = "";
    @AddKeyData({groups: [ContainerKeyGroup.Saved]})
    public worldSave: string = "";

    @AddKeyData({sync: Sync.ToClient})
    public visitors: string[] = [];
    @AddKeyData({sync: Sync.ToClient})
    public locationId: number = 0;
    @AddKeyData({sync: Sync.ToClient})
    public netId: number = -1;
}

export class PlayerZonePluginContainer extends ZonePluginContainer<PlayerZonePluginContainerData> {
    public defaultData = new PlayerZonePluginContainerData();
}