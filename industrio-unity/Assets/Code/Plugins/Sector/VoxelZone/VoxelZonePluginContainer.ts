import { ZonePluginContainerData } from "../Zone/ZonePluginContainer";
import Container from "Code/Plugins/Containers/Container";

export abstract class VoxelZonePluginContainerData extends ZonePluginContainerData {
    public abstract dataPack: string;
    public abstract netId: number;
}

export abstract class VoxelZonePluginContainer<T extends VoxelZonePluginContainerData = VoxelZonePluginContainerData> extends Container<T> {
    public abstract defaultData: T;
}