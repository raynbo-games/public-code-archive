import { Airship, Platform } from "@Easy/Core/Shared/Airship";
import { AirshipServerAccessMode } from "@Easy/Core/Shared/Airship/Types/AirshipServerManager";
import { Game } from "@Easy/Core/Shared/Game";
import { NetworkFunction } from "@Easy/Core/Shared/Network/NetworkFunction";
import { NetworkSignal } from "@Easy/Core/Shared/Network/NetworkSignal";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { GameCoordinatorServers } from "@Easy/Core/Shared/TypePackages/game-coordinator-types";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import { AreaCommand } from "Code/Commands/AreaCommand";
import { GetCodeCommand } from "Code/Commands/GetCodeCommand";
import { GiveCommand } from "Code/Commands/GiveCommand";
import { InfoCommand } from "Code/Commands/InfoCommand";
import { JoinCodeCommand } from "Code/Commands/JoinCodeCommand";
import { JoinPlayerCommand } from "Code/Commands/JoinPlayerCommand";
import { RejoinCommand } from "Code/Commands/RejoinCommand";
import { ShutdownCommand } from "Code/Commands/ShutdownCommand";
import PluginManager from "Code/PluginManager/PluginManager";
import EventPlugin from "Code/Plugins/Event/EventPlugin";
import GuiAssetContainer from "Code/Plugins/Gui/GuiAssetContainer";
import GuiPlugin from "Code/Plugins/Gui/GuiPlugin";
import PlayersPlugin from "Code/Plugins/Players/PlayersPlugin";
import SectorPlugin from "Code/Plugins/Sector/SectorPlugin";
import { SectorPluginConfig } from "Code/Plugins/Sector/SectorPluginConfig";
import { Sector, SectorArea } from "Code/Plugins/Sector/SectorType";
import SoundAssetContainer from "Code/Plugins/Sound/SoundAssetContainer";
import SystemPlugin, { Logger } from "Code/Plugins/System/SystemPlugin";
import { CodeGenerator } from "Code/Utility/CodeGenerator";
import MiscAssetContainer from "./MiscAssetContainer";
import LoadingGui from "Code/Plugins/Gui/Components/LoadingGui";
import { GameLayer, Layer } from "@Easy/Core/Shared/Util/Layer";
import { PlayCommand } from "Code/Commands/PlayCommand";
import { SpawnCommand } from "Code/Commands/SpawnCommand";
import AnimationContainer from "./AnimationContainer";

@AirshipComponentMenu("Industrio/Singletons/Game Manager")
export default class GameManager extends AirshipSingleton {
    public guis: GuiAssetContainer;
    public sounds: SoundAssetContainer;
    public misc: MiscAssetContainer;
    public animations: AnimationContainer;
    @NonSerialized()
    public systemParent: Transform;

    public logger: Logger;
    @NonSerialized()
    public isInitialized: boolean = false;
    public waitForServerInitialized = new NetworkFunction<[], [void]>("GameManager.waitForInitialized");
    public onStartLoad = new NetworkSignal<[status: string, percentage: number, actionText: string]>("GameManager.onStartLoad");
    public onUpdateLoadStatus = new NetworkSignal<[status: string, percentage: number]>("GameManager.onUpdateLoadStatus");
    public onEndLoad = new NetworkSignal("GameManager.onEndLoad");
    @NonSerialized()
    public loadingScreen?: LoadingGui;

    public Awake(): void {
        this.systemParent = GameObject.CreateAtPos(Vector3.zero, "System").transform;
        this.systemParent.transform.parent = this.gameObject.transform;
        this.systemParent.gameObject.SetActive(false);
        if ($SERVER) {
            this.waitForServerInitialized.server.SetCallback(() => {
                while (!this.isInitialized) WaitFrame();
            });
        }
        while (Airship.Players.GetPlayers().size() === 0) WaitFrame();
        //Loads essential game stuff
        if ($CLIENT) {
            const guiPlugin = PluginManager.Get().GetOrCreatePlugin(GuiPlugin);
            this.loadingScreen = guiPlugin.StartLoading("Loading Server", 10, "Joining Game");
            this.onStartLoad.client.OnServerEvent((status, percentage, actionText) => {
                this.isInitialized = false;
                guiPlugin.StartLoading(status, percentage, actionText);
            });
            this.onUpdateLoadStatus.client.OnServerEvent((status, percentage) => guiPlugin.loadingScreen!.UpdateStatus(status, percentage));
            this.onEndLoad.client.OnServerEvent(() => {
                this.loadingScreen = undefined;
                guiPlugin.EndLoading();
                this.isInitialized = true;
            });
            this.waitForServerInitialized.client.FireServer();
            Physics.IgnoreLayerCollision(Layer.CHARACTER, GameLayer.GAMELAYER_10, true);
            Physics.IgnoreLayerCollision(Layer.DEFAULT, GameLayer.GAMELAYER_10, false);
        }
        if ($SERVER) this.PreInitializeServer();
        PluginManager.Get().Initialize();
        this.logger = PluginManager.Get().GetOrCreatePlugin(SystemPlugin).CreateLogger(tostring(GameManager));
        
        //Loads game plugins
        PluginManager.Get().GetOrCreatePlugin(PlayersPlugin);
        PluginManager.Get().GetOrCreatePlugin(SectorPlugin);
        PluginManager.Get().GetOrCreatePlugin(EventPlugin);

        //Runs first ticks and finishes game start
        if ($SERVER) {
            PluginManager.Get().RunFirstTicks();
            this.ListServer();
            this.logger.Send(`Server is fully initialized`);
        }
        this.isInitialized = true;
    }

    @Client()
    public EndLoad(): void {
        PluginManager.Get().GetOrCreatePlugin(GuiPlugin).EndLoading();
    }

    @Server()
    public ShutdownServer(reason: string = "No Reason Mentioned"): void {
        this.DelistServer();
        this.onStartLoad.server.FireAllClients("Server Shutting Down", 100, "Server Shutting Down");
        this.logger.Send(`Shutting down server!`);
        Platform.Server.ServerManager.SetAccessMode(AirshipServerAccessMode.CLOSED);
        Airship.Players.onPlayerJoined.Connect((player) => player.Kick(`Server Shutting Down: ${reason}`));
        Airship.Players.GetPlayers().forEach((player) => player.Kick(`Server Shutting Down: ${reason}`));
        this.logger.Send(`Shutting down plugin manager`);
        PluginManager.Get().QueueShutdown();
        PluginManager.Get().WaitForShutdown();
        this.logger.Send(`Plugin manager has shutdown`);
        this.logger.Send(`Server has shut down!`);
        throw reason;
    }

    @Server()
    public PreInitializeServer(): void {
        Airship.Chat.RegisterCommand(new ShutdownCommand());
        Airship.Chat.RegisterCommand(new GetCodeCommand());
        Airship.Chat.RegisterCommand(new JoinCodeCommand());
        Airship.Chat.RegisterCommand(new RejoinCommand());
        Airship.Chat.RegisterCommand(new AreaCommand());
        Airship.Chat.RegisterCommand(new GiveCommand());
        Airship.Chat.RegisterCommand(new InfoCommand());
        Airship.Chat.RegisterCommand(new JoinPlayerCommand());
        Airship.Chat.RegisterCommand(new PlayCommand());
        Airship.Chat.RegisterCommand(new SpawnCommand());
        Platform.Server.ServerManager.onShutdown.Connect(() => this.ShutdownServer());
    }

    public Update(dt: number): void {
        if (!this.isInitialized) return;
        if ($SERVER) PluginManager.Get().Tick(dt);
    }

    @Server()
    public DelistServer(): boolean {
        if (Game.IsEditor()) return true;
        return Platform.Server.ServerManager.DelistServer().await()[0];
    }

    @Server()
    public ListServer(): boolean {
        if (Game.IsEditor()) return true;
        const data = this.GetServerData();
        if (!data) return false;
        if (data.tags.size() < 2) return false;
        return Platform.Server.ServerManager.ListServer({
            name: `Server for a '${data.tags[0]}' sector in the '${data.tags[1]}' area`,
        }).await()[0];
    }

    @Server()
    public GetServerData(): GameCoordinatorServers.PublicServerData | undefined {
        if (Game.IsEditor()) return undefined;
        const res = Platform.Server.ServerManager.GetServer(Game.serverId).await();
        if (!res[0]) return;
        return res[1];
    }

    @Server()
    public GetServerType(): { sector: Sector, area: SectorArea } | undefined {
        const data = this.GetServerData();
        if (!data || data.tags.size() < 2) return;
        return { sector: data.tags[0] as Sector, area: data.tags[1] as SectorArea };
    }

    @Server()
    public TransferPlayerToServerIfNeeded(player: Player, sector: Sector, area: SectorArea): boolean {
        if (Game.IsEditor()) return false;
        if (this.CheckServer(sector, area)) return false;
        return this.TransferPlayerToServer(player, sector, area);
    }

    @Server()
    public TransferPlayerToServer(player: Player, sector: Sector, area: SectorArea): boolean {
        if (Game.IsEditor()) return false;
        let serverId = this.GetExistingServer(sector, area, [Game.serverId]);
        if (!serverId) serverId = this.CreateServer(sector, area)?.serverId;
        if (!serverId) return false;
        this.onStartLoad.server.FireClient(player, "Transferring Servers", 100, `Transferring to ${sector} in ${area}`);
        return Platform.Server.Transfer.TransferToServer(player, serverId, { serverTransferData: undefined }).await()[0];
    }

    @Server()
    public CheckServer(sector: Sector, area: SectorArea): boolean {
        if (Game.IsEditor()) return true;
        const data = this.GetServerType();
        if (data?.sector !== sector) return false;
        if (data?.area !== area) return false;
        return true;
    }

    @Server()
    public GetExistingServer(sector: Sector, area: SectorArea, exclude: string[] = []): string | undefined {
        if (Game.IsEditor()) return undefined;
        let page = 0;
        let serverId: string | undefined = undefined;
        while (!serverId || serverId === Game.serverId) {
            const res = Platform.Server.ServerManager.GetServerList(page).await();
            if (!res[0]) break;
            if (res[1].entries.isEmpty()) break;
            const server = res[1].entries.find((data) => data.tags[0] === sector && data.tags[1] === area && data.playerCount < data.maxPlayers);
            if (server !== undefined && !exclude.includes(server.serverId)) serverId = server.serverId;
            page++;
        }
        return serverId;
    }

    @Server()
    public CreateServer(sector: Sector, area: SectorArea): GameCoordinatorServers.PublicServerData | undefined {
        if (Game.IsEditor()) return undefined;
        const data = SectorPluginConfig.Sectors[sector].Areas[area].MaxPlayers;
        const res = Platform.Server.ServerManager.CreateServer({
            accessMode: GameCoordinatorServers.AccessMode.OPEN,
            maxPlayers: data,
            tags: [sector, area],
        }).await();
        if (!res[0]) return;
        return res[1];
    }

    @Server()
    public TransferPlayerToCode(player: Player, code: string): boolean {
        const userId = CodeGenerator.GetUserFromCode(code);
        return this.TransferPlayerToUserId(player, userId);
    }

    @Server()
    public TransferPlayerToUserId(player: Player, userId?: string): boolean {
        if (!userId) return false;
        if (userId === player.userId) return PluginManager.Get().GetOrCreatePlugin(PlayersPlugin).SendUserToLocalHome(player);
        const userLocationRes = Platform.Server.User.GetUserLocationById(userId).await();
        if (!userLocationRes[0] || !userLocationRes[1]) return false;
        if (userLocationRes[1].serverId === Game.serverId) {
            PluginManager.Get().GetOrCreatePlugin(PlayersPlugin).SendUserToLocalZone(player, userId);
        }
        return Platform.Server.Transfer.TransferToServer(player, userLocationRes[1].serverId, {
            serverTransferData: {
                Joining: userId,
            }
        }).await()[0];
    }
}