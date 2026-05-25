import { Game } from "@Easy/Core/Shared/Game";
import { NetworkFunction } from "@Easy/Core/Shared/Network/NetworkFunction";
import { NetworkSignal } from "@Easy/Core/Shared/Network/NetworkSignal";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { ColorUtil } from "@Easy/Core/Shared/Util/ColorUtil";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import { SystemManagerConfig } from "./SystemManagerConfig";
import { Airship, Platform } from "@Easy/Core/Shared/Airship";
import { Signal } from "@Easy/Core/Shared/Util/Signal";

enum LogMessageLevel {
    Info = "INFO",
    Warn = "WARN",
    Error = "ERROR",
}

/**A message in a log */
class LogMessage {
    /**The content of the message */
    public readonly text: string;
    /**The time the message was logged */
    public readonly timestamp: string;
    /**The type of message */
    public readonly level: LogMessageLevel;

    public constructor(text: string, level: LogMessageLevel) {
        this.text = text;
        this.level = level;
        this.timestamp = DateTime.now().FormatUniversalTime("%d.%m.%Y@%H:%M.%S");
    }
}

/**A logger for a system */
export class Logger {
    /**The name of the logger */
    public readonly name: string;
    /**Logger unique id */
    public readonly loggerId: number;
    /**Logger unique id from the client */
    public readonly clientLoggerId?: number;
    /**The id of the client this logger is from */
    public readonly userId?: string;
    /**The username of the client this logger is from */
    public readonly username?: string;
    /**All messages for the logger */
    public readonly messages: LogMessage[] = [];

    public constructor(name: string, id: number, client?: Player, clientId?: number) {
        this.name = name;
        this.loggerId = id;
        this.clientLoggerId = clientId;
        if (client) {
            this.userId = client.userId;
            this.username = client.username;
        }
    }

    /**
     * Creates a new message in this logger
     * @param text The text of the message
     * @param level The log level of the message
     * @returns The created message object
     */
    private CreateMsg(text: string, level: LogMessageLevel): LogMessage {
        const msg = new LogMessage(text, level);
        if ($CLIENT) SystemManager.Get().SyncMsg(this, msg);
        this.messages.push(msg);
        return msg;
    }

    /**
     * Adds a message from the client on the server
     * @param msg The message to add
     */
    public AddClientMsg(msg: LogMessage): void {
        if ($CLIENT) throw SystemManager.Get().logger.Error(`Cannot add a client message to server on the client!`);
        this.messages.push(msg);
    }

    /**
     * Sends a message to the log.
     * @param text The content of the message.
     */
    public Send(text: string): void {
        const msg = this.CreateMsg(text, LogMessageLevel.Info);
        print(ColorUtil.ColoredText(Color.green, `[${this.name}] [${msg.level}] [${msg.timestamp}]: ${msg.text}`));
    }

    /**
     * Sends a warning message to the log.
     * @param text The content of the message.
     */
    public Warn(text: string): void {
        const msg = this.CreateMsg(text, LogMessageLevel.Warn);
        warn(ColorUtil.ColoredText(Color.yellow, `[${this.name}] [${msg.level}] [${msg.timestamp}]: ${msg.text}`));
    }

    /**
     * Sends a message to the log and throws an error.
     * @param text The content of the error.
     */
    public Error(text: string): void {
        const msg = this.CreateMsg(text, LogMessageLevel.Error);
        throw error(ColorUtil.ColoredText(Color.red, `[${this.name}] [${msg.level}] [${msg.timestamp}]: ${msg.text}`));
    }
}

/**Keeps track of daily and total game playtime and adds it to _stats */
export class PlaytimeTracker {
    /**Total playtime from removed players */
    private playtime: number = 0;
    /**Join time for each active player */
    private readonly joinTimes = new Map<Player, number>();
    /**Tracks usernames of players that joined this date */
    private readonly usernames: string[] = [];

    /**Adds a player's join time to the tracker */
    public AddPlayer(player: Player): void {
        this.joinTimes.set(player, DateTime.now().TimestampMilliseconds);
        if (!this.usernames.includes(player.username)) this.usernames.push(player.username);
    }

    /**Removes a player's join time from the tracker and adds the time since to the playtime */
    public RemovePlayer(player: Player): void {
        const joinTime = this.joinTimes.get(player);
        if (!joinTime) return SystemManager.Get().logger.Warn(`Could not find join time for player: ${player.username}`);
        this.joinTimes.delete(player);
        const elapsedTime = DateTime.now().TimestampMilliseconds - joinTime;
        this.playtime += elapsedTime;
    }

    /**
     * Returns the playtime in the given format
     * @param format Choses the measurement to use (will be rounded to the nearest hundredth)
     */
    public GetPlaytime(format: "milliseconds" | "seconds" | "minutes" | "hours"): number {
        let playtime = this.playtime;
        this.joinTimes.forEach((joinTime) => playtime += DateTime.now().TimestampMilliseconds - joinTime);
        switch (format) {
            case "milliseconds":
                return math.round(playtime * 100) / 100;
            case "seconds":
                return math.round((playtime / 1000) * 100) / 100;
            case "minutes":
                return math.round((playtime / 60000) * 100) / 100;
            case "hours":
                return math.round((playtime / 3600000) * 100) / 100;
            default:
                return playtime;
        }
    }

    /**
     * Adds the current stats to the _stats in the datastore
     * @param date The date to add the playtime too
     */
    public UpdateDatastore(date: string): void {
        if (!$SERVER) throw SystemManager.Get().logger.Error(`Cannot shutdown playtime logger on client!`);
        const playtime = this.GetPlaytime("minutes");
        Platform.Server.DataStore.GetAndSetKey(`_stats`, (data) => {
            try {
                if (!data) data = {};
                let d = data as {
                    [key: string]: {
                        playtime: number;
                        players: string[];
                    }
                };
                const s = date in d ? d[date] : {
                    players: [],
                    playtime: 0,
                };
                const st = "_total" in d ? d["_total"] : {
                    players: [],
                    playtime: 0,
                };
                this.usernames.forEach((username) => {
                    if (!s.players.includes(username)) s.players.push(username);
                    if (!st.players.includes(username)) st.players.push(username);
                });
                s.playtime += playtime;
                st.playtime += playtime;
                SystemManager.Get().logger.Send(`Added ${this.playtime} minutes to server stats`);
                d[date] = s;
                d["_total"] = st;
                return d;
            } catch (e) {
                throw SystemManager.Get().logger.Error(`Could not set server stat for shutdown: ${e}`);
            }
        }).await();
        this.usernames.clear();
        this.joinTimes.keys().forEach((player) => this.usernames.push(player.username));
    }

    /**SERVER ONLY */
    public constructor() {
        if ($CLIENT) throw SystemManager.Get().logger.Error(`Cannot create playtime logger on client!`);
        Airship.Players.ObservePlayers((player) => {
            this.AddPlayer(player);
            return () => this.RemovePlayer(player);
        });
        SystemManager.Get().onDateChanged.Connect((last) => this.UpdateDatastore(last));
    }
}

@AirshipComponentMenu("Survival Island/Singletons/System Manager")
export default class SystemManager extends AirshipSingleton {
    /**Config */
    private readonly config: SystemManagerConfig = SystemManagerConfig;
    /**All active loggers */
    private readonly loggers: Logger[] = [];
    /**The playtime tracker that keeps track of server playtime (SERVER ONLY) */
    private playtimeTracker: PlaytimeTracker;
    /**All client loggers sent to the server */
    private readonly clientLoggers = new Map<string, Logger[]>();
    /**Used to send client logs to the server on disconnect */
    private readonly onClientLoggerCreated = new NetworkSignal<[loggerId: number, loggerName: string]>("SystemManage.onClientLoggerCreated");
    /**Used to send client log messages to the server */
    private readonly onClientMsg = new NetworkSignal<[loggerId: number, msg: LogMessage]>("SystemManage.onClientMsg");
    /**Used to send client log messages to the server */
    private readonly onPing = new NetworkFunction<[], [void]>("SystemManage.onPing");
    /**The start time of the object */
    private readonly startTime = DateTime.now();
    /**The current date on the server */
    private dateTimestamp = DateTime.now().FormatUniversalTime("%d.%m.%Y");
    /**Used to give created loggers a unique id */
    private _id: number = 0;

    /**Used to send on date changed event to the client to make sure they are in sync as DateTime.now() is slightly different on server/client*/
    private readonly onDateChangedSync = new NetworkSignal("SystemManager.onDateChanged");
    /**Fires when the irl date changes */
    public readonly onDateChanged = new Signal<[lastDate: string, newDate: string]>();

    /**Logger for system manager */
    public logger: Logger;

    /**Creates a new logger and adds it to the system */
    public CreateLogger(name: string): Logger {
        const logger = new Logger(name, this._id++);
        if ($CLIENT) this.onClientLoggerCreated.client.FireServer(logger.loggerId, logger.name);
        this.loggers.push(logger);
        return logger;
    }

    /**Adds a new logger to the client loggers */
    @Server()
    public AddClientLogger(player: Player, loggerId: number, loggerName: string): Logger {
        const logger = new Logger(loggerName, this._id++, player, loggerId);
        const loggers = this.clientLoggers.get(`${player.username} : ${player.userId}`) ?? [];
        loggers.push(logger);
        this.clientLoggers.set(`${player.username} : ${player.userId}`, loggers);
        return logger;
    }

    /**Gets a logger with a given name */
    public GetLogger(name: string): Logger | undefined {
        return this.loggers.find((logger) => logger.name === name);
    }

    /**
     * Gets a client logger on the server
     * @param client The player the logger is connected to
     * @param id The client id of the logger
     * @returns The logger if it exists
     */
    @Server()
    public GetClientLogger(client: Player, id: number): Logger | undefined {
        return this.clientLoggers.get(`${client.username} : ${client.userId}`)?.find((logger) => logger.clientLoggerId === id);
    }

    /**Sends a message to the server */
    @Client()
    public SyncMsg(logger: Logger, msg: LogMessage): void {
        this.onClientMsg.client.FireServer(logger.loggerId, msg);
    }

    /**
     * Gets the client -> server -> client ping in milliseconds
     * @param samples The number of samples to take
     * @param time The total time in seconds to take all samples
     * @returns The average ping in milliseconds across all samples
     */
    @Client()
    public GetPing(samples: number, time: number): number {
        const pings: number[] = [];
        const sample = () => {
            const startT = DateTime.now().TimestampMilliseconds;
            this.onPing.client.FireServer();
            const endT = DateTime.now().TimestampMilliseconds;
            const ping = endT - startT;
            pings.push(ping);
            if (pings.size() === samples) return;
            task.delay((((time * 1000) / samples) - ping) / 1000, () => sample());
        }
        task.defer(() => sample());
        while (pings.size() !== samples) WaitFrame();
        let total = 0;
        for (let i = 0; i < samples; i++) total += pings[i];
        total /= samples;
        return math.round(total);
    }

    /**
     * Gets logs from a client or the server
     * @param player The client to get logs from
     */
    @Server()
    public GetLogs(player?: Player): Logger[] {
        if (player) return this.clientLoggers.get(`${player.username} : ${player.userId}`) ?? [];
        return this.loggers;
    }

    /**Gets the time data for this object */
    private GetTime() {
        const t = DateTime.now();
        return {
            start: this.startTime.FormatUniversalTime("%d.%m.%Y@%H:%M.%S"),
            end: t.FormatUniversalTime("%d.%m.%Y@%H:%M.%S"),
            runtime: t.TimestampSeconds - this.startTime.TimestampSeconds,
        }
    }

    /**Gets the seconds left in the day with a 1 min buffer to make sure date updates right*/
    public GetSecondsLeftInDay(): number {
        const date = DateTime.now().ToUniversalTime();
        //Time till next day with 1 min buffer
        return math.round(((24 - date.Hour) * 60 + (60 - date.Minute)) * 60 + (60 - date.Second)) + 60;
    }

    /**Runs on game shutdown */
    @Server()
    public Shutdown(): void {
        const serverData = {
            serverId: Game.serverId,
            time: this.GetTime(),
            logs: this.loggers,
            clients: this.clientLoggers,
        }
        Platform.Server.DataStore.GetAndSetKey(`_logs`, (data) => {
            if (!data) data = {};
            let d = data as {
                [key: string]: unknown;
            };
            d[`Shutdown Time: ${DateTime.now().FormatUniversalTime("%d.%m.%Y@%H:%M.%S")}    ServerId: ${Game.serverId}`] = serverData;
            return d;
        });
        this.playtimeTracker.UpdateDatastore(this.dateTimestamp);
    }

    /**Updates date when it changes */
    private OnDateChanged(): void {
        const dateTimestamp = DateTime.now().FormatUniversalTime("%d.%m.%Y");
        this.onDateChanged.Fire(this.dateTimestamp, dateTimestamp);
        this.dateTimestamp = dateTimestamp;
        if ($SERVER) this.onDateChangedSync.server.FireAllClients();
    }

    protected Awake(): void {
        this.logger = this.CreateLogger(tostring(SystemManager));
        if ($CLIENT) {
            //Log system info
            this.logger.Send(`Client is running on ${Game.IsMobile() ? "mobile" : "pc"}`);
            this.onDateChangedSync.client.OnServerEvent(() => this.OnDateChanged());
            const checkPing = () => {
                const ping = this.GetPing(this.config.Ping.Samples, this.config.Ping.Duration * 60);
                this.logger.Send(`Client ping averaged ${ping}ms in the last ${this.config.Ping.Duration * 60} seconds`);
                task.delay(this.config.Ping.Frequency * 60, () => checkPing());
            }
            task.defer(() => checkPing());
        } 
        if ($SERVER) {
            this.playtimeTracker = new PlaytimeTracker();
            this.onPing.server.SetCallback(() => {});
            this.onClientLoggerCreated.server.OnClientEvent((player, loggerId, loggerName) => 
                this.AddClientLogger(player, loggerId, loggerName));
            this.onClientMsg.server.OnClientEvent((player, loggerId, msg) => 
                this.GetClientLogger(player, loggerId)?.AddClientMsg(msg));
            Platform.Server.ServerManager.onShutdown.Connect(() => {
                this.Shutdown();
            });
            const updateDate = () => {
                const secondsLeftInDay = this.GetSecondsLeftInDay();
                SystemManager.Get().logger.Send(`Setting date to update in ${secondsLeftInDay} seconds`);
                task.delay(secondsLeftInDay, () => {
                    this.OnDateChanged();
                    updateDate();
                });
            }
            updateDate();
        }
    }
}