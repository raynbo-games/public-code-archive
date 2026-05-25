import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import Plugin from "./Plugin";
import SystemManager, { Logger } from "Code/Plugins/System/SystemPlugin";
import { ColorUtil } from "@Easy/Core/Shared/Util/ColorUtil";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import { NetworkSignal } from "@Easy/Core/Shared/Network/NetworkSignal";
import GameManager from "Code/GameManager/GameManager";

@AirshipComponentMenu("Industrio/Singletons/Plugin Manager")
export default class PluginManager extends AirshipSingleton {
    /**Next plugin id */
    @NonSerialized()
    public nextId: number = $CLIENT ? -1 : 1;
    /**All active plugins */
    private readonly plugins = new Map<number, Plugin>();
    /**Active plugins sorted by priority then id */
    private readonly sortedPlugins: Plugin[] = [];
    /**Logs plugin data */
    public logger: Logger;
    /**True after this manager has been fully initialized */
    @NonSerialized()
    public isInitialized: boolean = false;
    /**True after this manager has been fully shut down */
    @NonSerialized()
    public isShutdown: boolean = false;
    /**Creates a plugin on the other side of the server - client */
    public onCreateEvent = new NetworkSignal<[pluginName: string, id: number]>("PluginManager.onCreateEvent");

    /**Tick signal*/
    private onTick = new NetworkSignal<[dt: number]>("PluginManager.onTick");
    private isTicking: boolean = false;
    private skippedTickTimes: number = 0;

    public Initialize(): void {
        this.logger = this.GetOrCreatePlugin(SystemManager).CreateLogger(tostring(PluginManager));
        this.isInitialized = true;
        if ($CLIENT) this.onTick.client.OnServerEvent((dt) => this.Tick(dt));
    }

    /**Yields until PluginManager has been initialized */
    public WaitForInitialized(): void {
        while (!this.isInitialized) WaitFrame();
    }

    /**Queues shutdown for all plugins */
    public QueueShutdown(): void {
        this.sortedPlugins.forEach((plugin) => plugin.QueueShutdown());
        task.spawn(() =>{
            while (!this.sortedPlugins.isEmpty()) WaitFrame();
            this.isShutdown = true;
        });
    }

    /**Yields until PluginManager has been fully shut down */
    public WaitForShutdown(): void {
        while (!this.isShutdown) WaitFrame();
    }

    /**
     * Throws an error in the logger if its ready or just logs it.
     * @param msg The error message
     */
    public Error(msg: string): void {
        throw this.logger ? this.logger.Error(msg) : error(ColorUtil.ColoredText(Color.red, msg));
    }

    /**
     * Logs in the logger if its ready or just logs it.
     * @param msg The log message
     */
    public Log(msg: string): void {
        this.logger ? this.logger.Send(msg) : print(ColorUtil.ColoredText(Color.green, msg));
    }

    /**
     * Removes a plugin from the manager
     * @param plugin The plugin to remove
     */
    public RemovePlugin<T extends Plugin>(plugin: T): void {
        if (!this.plugins.keys().includes(plugin.id)) throw this.Error(`Could not remove plugin with name of '${plugin.name}' and id '${plugin.id}' not found`);
        this.plugins.delete(plugin.id);
        this.SortPlugins();
        this.Log(`Removed plugin with id '${plugin.id}' of type '${plugin.name}'`);
    }

    /**
     * Creates a new plugin of a given type
     * @param plugin The plugin to create an instance of
     * @param instanceKey The instance key of the plugin
     * @returns The created plugin instance
     */
    public CreatePlugin<T extends Plugin>(plugin: Constructor<T>, instanceKey?: string): T {
        const id = this.nextId++;
        if (instanceKey !== undefined) {
            const existing = this.sortedPlugins.find((instance) => instance.type === plugin && instance.instanceKey === instanceKey);
            if (existing) this.Error(`Cannot create plugin '${tostring(plugin)}' as instance key of '${instanceKey}' is already in use!`);
        }
        const instance = new plugin();
        instance.instanceKey = instanceKey;
        const refs = new Map<Constructor<Plugin>, Plugin>();
        instance.GetDependencies().forEach((dep) => {
            if (refs.has(dep)) return instance.logger.Warn(`Duplicate ref for '${tostring(plugin)}' on '${instance.name}:${id}'`);
            const refInstance = this.GetOrCreatePlugin(dep);
            refs.set(dep, refInstance);
        });
        instance.SetIdAndRefs(plugin, id, refs);
        this.plugins.set(id, instance);
        this.SortPlugins(); //Must be after instance add and before any plugin creations calls to avoid infinite create loops
        if (tostring(plugin) !== tostring(SystemManager)) instance.logger = this.GetOrCreatePlugin(SystemManager).CreateLogger(instanceKey ? `${tostring(plugin)}:${instanceKey}:${id}` : `${tostring(plugin)}:${id}`);
        this.Log(`Created plugin with id '${instance.id}' of type '${instance.name}'`);
        return instance;
    }

    /**
     * Gets the plugin of a given type with the lowest id or creates a new one
     * @param plugin The plugin type to search for
     * @returns A plugin of a given type
     */
    public GetOrCreatePlugin<T extends Plugin>(plugin: Constructor<T>): T {
        const instances = this.GetPluginsOfType(plugin);
        if (instances.isEmpty()) return this.CreatePlugin(plugin);
        return instances[0];
    }

    /**
     * Gets all plugins of a given type
     * @param plugin The plugin type to search for
     * @returns A list of plugins with that type
     */
    public GetPluginsOfType<T extends Plugin>(plugin: Constructor<T>): T[] {
        return this.GetPluginsOfName(tostring(plugin));
    }

    /**
     * Gets all plugins of a given name
     * @param name The plugin name to search for
     * @returns A list of plugins with that name
     */
    public GetPluginsOfName<T extends Plugin>(name: string): T[] {
        return this.sortedPlugins.filter((instance) => instance.name === name) as T[];
    }

    /**
     * Sorts the plugins from highest priority to lowest and then lowest id to highest and saves it
     */
    public SortPlugins(): void {
        const pluginPriorities = new Map<number, Plugin[]>();
        const plugins = this.plugins.values().sort((a, b) => a.priority > b.priority);
        let lastPriority = -math.huge;
        plugins.forEach((plugin) => {
            if (lastPriority !== plugin.priority) {
                pluginPriorities.set(plugin.priority, [plugin]);
                lastPriority = plugin.priority;
                return;
            }
            pluginPriorities.get(plugin.priority)!.push(plugin);
        });

        this.sortedPlugins.clear();
        pluginPriorities.keys().sort((a, b) => a > b).forEach((priority) => {
            pluginPriorities.get(priority)!.sort((a, b) => a.id > b.id).forEach((plugin) => this.sortedPlugins.push(plugin));
        });
    }

    /**Runs the first 3 ticks to finish initializing the server and make sure its running smoothly */
    public RunFirstTicks(): void {
        if (!$SERVER) return this.logger.Error(`Cannot run initial ticks on client`);
        try {
            //Check errors from created plugin initializations
            this.logger.Send(`Running core plugin initializations...`);
            this.Tick(0, true, false);
            let errors = this.GetErroredPlugins();
            if (errors.size() > 0) this.logger.Error(`${errors.size()} Errors: ${errors.map((plugin) => plugin.name).join(", ")}`);
            //Check errors from initialized plugin first ticks
            this.logger.Send(`Running core plugin first ticks...`);
            this.Tick(0, true, false);
            errors = this.GetErroredPlugins();
            if (errors.size() > 0) this.logger.Error(`${errors.size()} Errors: ${errors.map((plugin) => plugin.name).join(", ")}`);
            //Check errors from initialized plugin second ticks
            this.logger.Send(`Running core plugin second ticks...`);
            this.Tick(0, true, false);
            errors = this.GetErroredPlugins();
            if (errors.size() > 0) this.logger.Error(`${errors.size()} Errors: ${errors.map((plugin) => plugin.name).join(", ")}`);
            //Check errors from initialized plugin third ticks
            this.logger.Send(`Running core plugin third ticks...`);
            this.Tick(0, true, false);
            errors = this.GetErroredPlugins();
            if (errors.size() > 0) this.logger.Error(`${errors.size()} Errors: ${errors.map((plugin) => plugin.name).join(", ")}`);
            //At this point we can tell that they work
            this.logger.Send(`Plugins are successfully initialized and running...`);
        } catch (e) {
            this.logger.Error(`Failed to initialize plugins: ${e}`, false);
            GameManager.Get().ShutdownServer(`Failed to initialize plugins '${e}'`);
        }
    }

    /**
     * Ticks all plugins
     * @param dt The frame update time 
     * @param force Forces tick of all plugins (skips timeout)
     * @param canFail Set this to false to kill the program if it errors
     */
    public Tick(dt: number, force: boolean = false, canFail: boolean = true): void {
        //Skip tick if last tick is still going and add delta time from skipped ticks
        if (this.isTicking) {
            this.skippedTickTimes += dt;
            return;
        }
        this.isTicking = true;
        dt += this.skippedTickTimes;
        this.skippedTickTimes = 0;

        //Sort plugins by lifecycle events
        const initializePlugins = this.sortedPlugins.filter((plugin) => !plugin.isInitialized && !plugin.errored && !plugin.isInitializing);
        let tickPlugins = this.sortedPlugins.filter((plugin) => plugin.isInitialized && !plugin.isShuttingdown && !plugin.errored);
        const shutdownPlugins = this.sortedPlugins.filter((plugin) => plugin.isInitialized && plugin.isShuttingdown || plugin.errored);

        //Filters ticking plugins to only ones ready for tick
        if (!force) {
            tickPlugins.forEach((plugin) => plugin.timeTillNextTick -= dt);
            tickPlugins = tickPlugins.filter(plugin => plugin.timeTillNextTick <= 0);
            tickPlugins.forEach((plugin) => {
                plugin.tickDelta = plugin.tick + math.abs(plugin.timeTillNextTick);
                plugin.timeTillNextTick = plugin.tick;
            });
        }

        //Run lifecycle events
        initializePlugins.forEach((plugin) => plugin._Initialize());
        tickPlugins.forEach((plugin) => plugin._Tick("PreTick", canFail));
        tickPlugins.forEach((plugin) => plugin._Tick("Tick", canFail));
        tickPlugins.forEach((plugin) => plugin._Tick("PostTick", canFail));
        shutdownPlugins.forEach((plugin) => {
            if (!plugin.isActive) return;
            plugin._Shutdown();
            this.plugins.delete(plugin.id);
        });

        //Sort plugins and fire tick on clients
        if (shutdownPlugins.size() > 0) this.SortPlugins();
        if ($SERVER) this.onTick.server.FireAllClients(dt);
        this.isTicking = false;
    }

    /**Gets all plugins that have errored and awaiting shutdown */
    public GetErroredPlugins(): Plugin[] {
        const erroredPlugins: Plugin[] = [];
        this.plugins.values().forEach((plugin) => {
            if (plugin.errored) erroredPlugins.push(plugin);
        });
        return erroredPlugins;
    }
}