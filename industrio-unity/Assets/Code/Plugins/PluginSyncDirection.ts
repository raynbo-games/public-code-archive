import Plugin from "Code/PluginManager/Plugin";

export enum PluginSyncDirection {
    None,
    ServerToClient,
    ClientToServer,
    BiDirectional,
}


export function SyncMethodToServer<T>() {
    return (target: Plugin, property: string, descriptor: TypedPropertyDescriptor<T>) => {
        const func = descriptor.value;
        if ($CLIENT) {
            descriptor.value = (s: InferThis<T>, ...params: Parameters<T>): ReturnType<T> => {
                return func(s, ...params);
            }
        }
        return descriptor;
    };
}