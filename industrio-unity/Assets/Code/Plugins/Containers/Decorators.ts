import ObjectUtils from "@Easy/Core/Shared/Util/ObjectUtils";
import ContainerPlugin from "./ContainerPlugin";
import { ContainerData, ContainerKeyData } from "./Types";

export function AddKeyData(data: ContainerKeyData) {
    if (ObjectUtils.keys(data).size() === 0) error(`Obsolete AddKeyData decorator detected`);
    return (target: ContainerData, property: string) => {
        ContainerPlugin.AddKeyData(tostring(target).split("Data").join(""), property, data);
        return;
    };
}