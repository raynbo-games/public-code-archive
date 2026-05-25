import { SpecialValueType, Sync } from "./Enums";

/**You must name your data the same as your container but with "Data" appended to the end */
export interface ContainerData {}

export type ContainerKeyData = {
    specialValueType?: SpecialValueType,
    sync?: Sync,
    groups?: string[],
}

export type MapKey<T> = T extends Map<infer K, unknown> ? K : never;
export type MapValue<T> = T extends Map<unknown, infer V> ? V : never;

export type ContainerPair<T extends ContainerData, K extends keyof T> = [key: K, value: T[K], oldValue: T[K]];
export type ContainerMapPair<T extends ContainerData, K extends keyof T> = [key: K, mapKey: MapKey<T[K]>, value: MapValue<T[K]> | undefined, oldValue: MapValue<T[K]> | undefined];

export type MapSyncFunc<T> = (mapKey: MapKey<T>, value: MapValue<T> | undefined) => void;
export type CoreSyncFunc<T> = (value: T) => void;
export type SyncFunc<T> = T extends Map<unknown, unknown> ? MapSyncFunc<T> : CoreSyncFunc<T>;