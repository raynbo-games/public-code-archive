import Container from "../../Containers/Container";
import { ContainerData } from "Code/Plugins/Containers/Types";
import { AddKeyData } from "Code/Plugins/Containers/Decorators";
import { SpecialValueType, Sync } from "Code/Plugins/Containers/Enums";
import { ContainerKeyGroup } from "Code/Utility/ContainerKeyGroup";

export class StoragePluginContainerData implements ContainerData {
    @AddKeyData({ sync: Sync.ToClient })
    public ownerId: string = "";
    @AddKeyData({ sync: Sync.ToClient, groups: [ContainerKeyGroup.Saved] })
    public stackSize: number = -1;
    @AddKeyData({ sync: Sync.ToClient, specialValueType: SpecialValueType.Map, groups: [ContainerKeyGroup.Saved] })
    public inventory: Map<string, number> = new Map<string, number>();
}

export class StoragePluginContainer extends Container<StoragePluginContainerData> {
    public defaultData = new StoragePluginContainerData();

    public Load(ownerId: string, save?: Partial<StoragePluginContainerData>): void {
        this.SetKey("ownerId", ownerId);
        if (save) this.ApplyUpdate(save);
    }
}