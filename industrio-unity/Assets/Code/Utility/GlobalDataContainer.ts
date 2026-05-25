import { Platform } from "@Easy/Core/Shared/Airship";
import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import ObjectUtils from "@Easy/Core/Shared/Util/ObjectUtils";
import { Signal } from "@Easy/Core/Shared/Util/Signal";

interface SetKeyEvent {
    type: "set-global-data-key";
    name: string;
    key: string;
    value: unknown;
}

export abstract class GlobalData {}

export class GlobalDataContainer {
    private static bin = new Bin();
    private static data = new Map<string, GlobalData>();

    public static onKeyUpdated = new Signal<[name: string, key: string, value: unknown, oldValue: unknown]>();

    public static GetOrCreate<T extends GlobalData>(cons: Constructor<T>): T {
        if (!$SERVER) throw error("Cannot get or create a global data container on the client!");
        
        //Returns existing instance if it exists
        const existingInstance = this.data.get(tostring(cons)) as T | undefined;
        if (existingInstance) return existingInstance;

        const instance = new cons();

        //Load current global instance from datastore
        const save = this.Pull(cons);
        if (!save) {
            warn(`Staring with default data as save failed to load or does not exist yet!`);
        } else {
            ObjectUtils.assign(instance, save);
        }

        //Adds to instances
        this.data.set(tostring(cons), instance);
        return instance;
    }

    /**Ran once on server initialization */
    public static Initialize(): void {
        if (!$SERVER) throw error("Cannot initialize global data on client");

        this.bin.Add(Platform.Server.Messaging.Subscribe("global-events", (event: SetKeyEvent) => {
            this.HandleUpdateEvent(event);
        }));
    }

    /**Ran once on server shutdown */
    public static Shutdown(): void {
        this.bin.Clean();
        this.onKeyUpdated.Destroy();
    }

    private static HandleUpdateEvent(event: SetKeyEvent): void {
        switch (event.type) {
            case "set-global-data-key":
                this.SetKeyInternal(event.name, event.key, event.value);
                break;
        }
    }

    /**Locks a datastore key with the given name and returns success */
    private static Lock(name: string): boolean {
        const res = Platform.Server.DataStore.LockKeyOrStealSafely(`_GLOBAL:${name}`).await();
        if (!res[0]) {
            warn(`Could not lock key '_GLOBAL:${name}' due to error: ${res[1]}`);
            return false;
        } else if (!res[1]) {
            warn(`Could not lock key '_GLOBAL:${name}' as it is already locked by another server`);
            return false;
        }
        return true;
    }

    /**Unlocks a datastore key with the given name and returns success */
    private static Unlock(name: string): boolean {
        const res = Platform.Server.DataStore.UnlockKey(`_GLOBAL:${name}`).await();
        if (!res[0]) warn(`Could not unlock key '_GLOBAL:${name}' due to error: ${res[1]}`);
        return true;
    }

    /**Pulls the full current global data for a key */
    private static Pull<T extends GlobalData>(cons: Constructor<T>): T | undefined {
        const name = tostring(cons);
        if (!this.Lock(name)) return;
        
        const res = Platform.Server.DataStore.GetKey(`_GLOBAL:${tostring(cons)}`).await();

        if (!res[0]) {
            warn(`Could not get key '_GLOBAL:${tostring(cons)}' due to error: ${res[1]}`);
            return;
        }

        this.Unlock(name);

        return res[1] as T;
    }

    /**Sets the global value of a key on a global data set */
    public static SetKey<T extends GlobalData, K extends keyof T>(cons: Constructor<T>, key: K, value: T[K]): boolean {
        if (!$SERVER) throw error("Cannot set a key of a global data container on the client!");
        const name = tostring(cons);

        if (!this.Lock(name)) return false;

        //Get current data and set save
        const data = this.GetOrCreate(cons);

        const res = Platform.Server.DataStore.GetAndSetKey(`_GLOBAL:${tostring(cons)}`, (raw) => {
            const save = (raw ?? data) as T;
            save[key] = value;
            return save;
        }).await();

        this.Unlock(name);

        if (!res[0]) {
            warn(`Could not save key '_GLOBAL:${tostring(cons)}' due to error: ${res[1]}`);
            return false;
        }

        //Publish key updated event to other servers
        const event: SetKeyEvent = {
            type: "set-global-data-key",
            name: tostring(cons),
            key: key as string,
            value: value,
        }

        const publishRes = Platform.Server.Messaging.Publish("global-events", event).await();

        if (!publishRes[0]) {
            warn(`Could not publish key update for '${tostring(cons)}' due to error: ${publishRes[1]}`);
            return false;
        }

        return true;
    }

    /**Sets the global value of a key on a global data set */
    public static UpdateKey<T extends GlobalData, K extends keyof T>(cons: Constructor<T>, key: K, func: (value: T[K]) => T[K]): boolean {
        if (!$SERVER) throw error("Cannot set a key of a global data container on the client!");
        const data = this.GetOrCreate(cons);
        return this.SetKey(cons, key, func(data[key]));
    }

    /**Sets the key and fire updated event */
    private static SetKeyInternal(name: string, key: string, value: unknown): void {
        const data = this.data.get(name) as { [key: string]: unknown };
        if (!data) return;
        const oldValue = data[key];
        data[key] = value;
        this.onKeyUpdated.Fire(name, key, data[key], oldValue);
    }
}