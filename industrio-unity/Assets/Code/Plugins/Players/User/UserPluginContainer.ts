import { ContainerKeyGroup } from "Code/Utility/ContainerKeyGroup";
import Container from "../../Containers/Container";
import { AddKeyData } from "Code/Plugins/Containers/Decorators";
import { Sector, SectorArea } from "Code/Plugins/Sector/SectorType";
import { SpecialValueType, Sync } from "Code/Plugins/Containers/Enums";
import { ContainerData } from "Code/Plugins/Containers/Types";
import { StoragePluginContainerData } from "Code/Plugins/Inventory/Storage/StoragePluginContainer";
import { Items } from "Code/Data/Build/Items";

export class UserPluginContainerData implements ContainerData {
    @AddKeyData({sync: Sync.ToClient, groups: [ContainerKeyGroup.Saved]})
    public coins: number = 0;
    @AddKeyData({sync: Sync.ToClient, groups: [ContainerKeyGroup.Saved]})
    public sector: Sector = Sector.Industria;
    @AddKeyData({sync: Sync.ToClient, groups: [ContainerKeyGroup.Saved]})
    public area: SectorArea = SectorArea.PlayerZones;
    @AddKeyData({groups: [ContainerKeyGroup.Saved, ContainerKeyGroup.DefaultSaved]})
    public inventorySave: Partial<StoragePluginContainerData> = {
        inventory: new Map<string, number>([
            [tostring(Items.GetID(Items.WoodAxe)), 1]
        ])
    };
    @AddKeyData({sync: Sync.ToServer, specialValueType: SpecialValueType.Map, groups: [ContainerKeyGroup.Saved, ContainerKeyGroup.DefaultSaved]})
    public toolbar: Map<string, number> = new Map<string, number>([
        ["A", 1],
        ["1", Items.GetID(Items.WoodAxe)], 
        ["2", 0], 
        ["3", 0], 
        ["4", 0],
        ["5", 0],
        ["6", 0], 
        ["7", 0], 
        ["8", 0]
    ]);
    @AddKeyData({ sync: Sync.ToClient })
    public joining: string = "";
    @AddKeyData({sync: Sync.ToClient, specialValueType: SpecialValueType.Map, groups: [ContainerKeyGroup.Saved]})
    public zones = new Map<Sector, string>();
    @AddKeyData({ sync: Sync.ToServer })
    public blockPlacementRotation: number = 0;
    @AddKeyData({ sync: Sync.ToServer })
    public blockPlacementSide: number = 0;
}

export class UserPluginContainer extends Container<UserPluginContainerData> {
    public defaultData = new UserPluginContainerData();
}