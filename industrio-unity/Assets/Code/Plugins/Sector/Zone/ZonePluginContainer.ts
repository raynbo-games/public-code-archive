import Container from "../../Containers/Container";
import { ContainerData } from "Code/Plugins/Containers/Types";
import { ZoneAuth } from "./ZoneAuth";

export abstract class ZonePluginContainerData implements ContainerData {
    public abstract ownerId: string;
    public abstract visitors: string[];
    public abstract locationId: number;
    public abstract auth: Map<string, ZoneAuth>;
}

export abstract class ZonePluginContainer<T extends ZonePluginContainerData> extends Container<T> {
    public abstract defaultData: T;
}