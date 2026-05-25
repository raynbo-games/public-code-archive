import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { Signal } from "@Easy/Core/Shared/Util/Signal";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import { Logger } from "Code/Plugins/System/SystemPlugin";
import PluginManager from "./PluginManager";

/**Base class for plugins */
export default abstract class Plugin {
    /**Function running priority higher runs first */
    public abstract readonly priority: number;
    /**Tick frequency in seconds */
    public abstract readonly tick: number;
    /**The multiplier of the expected tick delta time to warn if over */
    public readonly tickTimeWarningRatio: number = 1.5;
    /**The number of ticks in a row this plugin can error before its forced to shutdown */
    public readonly maxTickErrors: number = 3;
    /**Plugin dependencies */
    protected abstract readonly dependencies: Constructor<Plugin>[];

    /**Plugin runtime references */
    private refs: Map<Constructor<Plugin>, Plugin>;
    /**Plugins that have this as a reference */
    private dependents: Plugin[] = [];

    /**The time in seconds until the next tick */
    public timeTillNextTick: number;
    /**The delta time in seconds of the last tick */
    public tickDelta: number = 0;

    /**Unique id for this plugin */
    public id: number;
    /**The logger for this plugin */
    public logger: Logger;

    /**True after the plugin initializes */
    public isInitialized: boolean = false;
    /**True after the plugin initializes */
    public isInitializing: boolean = false;
    /**True after the plugin queues shutdown */
    public isShuttingdown: boolean = false;
    /**True while the plugin is running tick functions */
    public isTicking: boolean = false;
    /**True until the plugin is done shutting down */
    public isActive: boolean = true;

    /**Fires when fully initialized */
    public onInitialized = new Signal();
    /**Fires before shutdown. */
    public onShutdown = new Signal();
    /**Fires after each tick. */
    public onTick = new Signal();
    /**Fires if this plugin shutdowns due to an error. */
    public onErrored = new Signal();
    /**True if plugin shutdowns due to errors */
    public errored: boolean = false;
    /**The number of ticks in a row this plugin has errored */
    public tickErrors: number = 0;
    /**Instance key for multiple plugin instances */
    public instanceKey?: unknown;
    /**This plugins type */
    public type: Constructor<Plugin>;

    /**Gets all dependencies for this plugin */
    public GetDependencies(): Constructor<Plugin>[] {
        return this.dependencies;
    }

    /**
     * Used by the plugin manager to set up the plugin on creation
     * @param id The plugin id
     * @param refs The references for plugins this plugin relies on
     */
    public SetIdAndRefs(pluginType: Constructor<Plugin>, id: number, refs: Map<Constructor<Plugin>, Plugin>): void {
        this.id = id;
        this.refs = refs;
        this.type = pluginType;
        this.name = tostring(this.type);
        refs.forEach((ref) => ref.AddDependantPlugin(this));
    }

    /**
     * Adds a dependant plugin to dependant
     */
    public AddDependantPlugin(plugin: Plugin): void {
        if (!this.dependents.includes(plugin)) this.dependents.push(plugin);
    }

    /**
     * Removes a dependant plugin to dependant
     */
    public RemoveDependantPlugin(plugin: Plugin): void {
        if (!this.dependents.includes(plugin)) return;
        this.dependents.remove(this.dependents.indexOf(plugin));
    }

    /**Initializes this plugin */
    public _Initialize(): void {
        this.isInitializing = true;
        this.logger.Send(`Initializing`);
        try {
            this.Initialize?.();
            if ($CLIENT) this.InitializeClient?.();
            if ($SERVER) this.InitializeServer?.();
        } catch (e) {
            this.logger.Error(`Error initializing plugin... forcefully shutting down: ${e}`, false);
            this.Error();
            error(e);
        }
        this.timeTillNextTick = this.tick;
        this.isInitializing = false;
        this.isInitialized = true;
        this.onInitialized.Fire();
        this.onInitialized.Destroy();
    }
    /**(INTERNAL) Runs on plugin start */
    protected Initialize?(): void;
    /**(INTERNAL) Runs on server during plugin start */
    protected InitializeServer?(): void;
    /**(INTERNAL) Runs on client during plugin start */
    protected InitializeClient?(): void;

    /**Shutdown this plugin */
    public _Shutdown(): void {
        while (!this.errored && this.isTicking) WaitFrame();

        this.dependents.forEach((plugin) => {
            plugin.refs.forEach((ref, cons) => {
                if (this !== ref) return;
                PluginManager.Get().logger.Warn(
                    `A plugin ${plugin.name}:${plugin.id} has a ref ${this.name}:${this.id} that is shutting down. THIS SHOULD NOT HAPPEN!`
                );
                plugin.refs.delete(cons);
            });
        });
        
        this.logger.Send(`${this.errored ? "Forcefully s" : "S"}hutting down`);
        try {
            this.onShutdown.Fire();
            this.Shutdown?.();
            if ($CLIENT) this.ShutdownClient?.();
            if ($SERVER) this.ShutdownServer?.();
        } catch (e) {
            this.logger.Error(`Error shutting down plugin: ${e}`, false);
            this.Error();
            print(`${e}`);
        }

        this.refs.forEach((ref) => ref.RemoveDependantPlugin(this));

        this.onErrored.Destroy();
        this.onShutdown.Destroy();
        this.onTick.Destroy();
        this.isActive = false;
    }
    /**(INTERNAL) Runs during plugin shutdown */
    protected Shutdown?(): void;
    /**(INTERNAL) Runs on the client during plugin shutdown */
    protected ShutdownClient?(): void;
    /**(INTERNAL) Runs on the server during plugin shutdown */
    protected ShutdownServer?(): void;

    /**Tick this plugin */
    public _Tick(stage: "PreTick" | "Tick" | "PostTick", canFail: boolean = true): void {
        this.isTicking = true;
        try {
            switch (stage) {
                case "PreTick":
                    this.PreTick?.(this.tickDelta);
                    if ($CLIENT) this.PreTickClient?.(this.tickDelta);
                    if ($SERVER) this.PreTickServer?.(this.tickDelta);
                    break;
                case "Tick":
                    this.Tick?.(this.tickDelta);
                    if ($CLIENT) this.TickClient?.(this.tickDelta);
                    if ($SERVER) this.TickServer?.(this.tickDelta);
                    this.onTick.Fire();
                    break;
                case "PostTick":
                    this.PostTick?.(this.tickDelta);
                    if ($CLIENT) this.PostTickClient?.(this.tickDelta);
                    if ($SERVER) this.PostTickServer?.(this.tickDelta);
                    break;
                default:
                    break;
            }
        } catch (e) {
            this.logger.Error(`Error ticking plugin: ${e}`, false);
            this.tickErrors += 1;
            if (this.tickErrors >= this.maxTickErrors) {
                this.logger.Error(`Forcing shutdown due to ${this.tickErrors} ticks erroring in a row`, false);
                this.Error();
            }
            if (!canFail) {
                this.Error();
            }
            print(`${e}`);
        }
        this.isTicking = false;

        if (this.tick > 0 && this.tickDelta > this.tick * this.tickTimeWarningRatio) this.logger.Warn(`Tick time exceeds ${this.tickTimeWarningRatio * 100}% of total time`);
    }
    /**(INTERNAL) Runs before each tick */
    protected PreTick?(dt: number): void;
    /**(INTERNAL) Runs on the client before each tick */
    protected PreTickClient?(dt: number): void;
    /**(INTERNAL) Runs on the server before each tick */
    protected PreTickServer?(dt: number): void;
    /**(INTERNAL) Runs for each tick */
    protected Tick?(dt: number): void;
    /**(INTERNAL) Runs on the client for each tick */
    protected TickClient?(dt: number): void;
    /**(INTERNAL) Runs on the server for each tick */
    protected TickServer?(dt: number): void;
    /**(INTERNAL) Runs after each tick */
    protected PostTick?(dt: number): void;
    /**(INTERNAL) Runs on the client after each tick */
    protected PostTickClient?(dt: number): void;
    /**(INTERNAL) Runs on the server after each tick */
    protected PostTickServer?(dt: number): void;

    /**Queues this plugin to shutdown on next tick */
    public QueueShutdown(): void {
        this.logger.Send(`Shutdown queued`);
        this.isShuttingdown = true;
    }

    /**Gets a plugin reference from dependencies */
    public GetRef<T extends Plugin>(plugin: Constructor<T>): T {
        const ref = this.refs.get(plugin) as T;
        if (!ref) this.logger.Error(`Attempted to get a ref that this plugin does not have`);
        return ref;
    }

    /**Sets this plugin to an errored state */
    public Error(): void {
        this.errored = true;
        this.onErrored.Fire();
    }
}