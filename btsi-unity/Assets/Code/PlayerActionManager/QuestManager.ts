import { Airship } from "@Easy/Core/Shared/Airship";
import { Game } from "@Easy/Core/Shared/Game";
import { NetworkFunction } from "@Easy/Core/Shared/Network/NetworkFunction";
import { NetworkSignal } from "@Easy/Core/Shared/Network/NetworkSignal";
import { Player } from "@Easy/Core/Shared/Player/Player";
import ArrowUI from "Code/ArrowUI";
import { QuestList } from "Code/Data/QuestList";

@AirshipComponentMenu("Survival Island/Singletons/Quest Manager")
export default class QuestManager extends AirshipSingleton {
    public quests = new Map<string, Quest>();
    public data = new Map<string, PlayerQuestData>();

    public task: QuestTask | undefined = undefined;
    public localQuestData: unknown = undefined;
    @NonSerialized()
    public localArrowUI: ArrowUI | undefined = undefined;

    public onSetTask = new NetworkSignal<[quest?: string, task?: number]>("QuestManager.onSetTask");
    public onClientCompleteTask = new NetworkFunction<[], void>("QuestManager.onClientCompleteTask");
    public onQuestStateFired = new NetworkSignal<[quest: string, key: string, data: QuestData]>("QuestManager.onQuestStateFired");
    public onQuestTaskStateFired = new NetworkSignal<[quest: string, task: number, key: string, data: QuestData]>("QuestManager.onQuestTaskStateFired");
    public onQuestTaskProgressChanged = new NetworkSignal<[quest: string, task: number, data: QuestData]>("QuestManager.onQuestTaskProgressChanged");
    public onTargetChanged = new NetworkSignal<[target: Vector3 | undefined]>("QuestManager.onTargetChanged");

    private RegisterQuest(quest: Quest): void {
        this.quests.set(quest.internalName, quest);
    }

    public Awake(): void {
        QuestList.forEach((q) => this.RegisterQuest(q));
        if (!$CLIENT) {
            this.onClientCompleteTask.server.SetCallback((player) => {
                const data = this.data.get(player.userId);
                if (!data || !data.activeQuest) return;
                if (!this.quests.get(data.activeQuest)!.tasks[data.quests[data.activeQuest].activeTask]!.clientSided) return;
                this.NextQuestTask(player);
            });
            return;
        }
        this.onTargetChanged.client.OnServerEvent((target) => {
            if (!target) {
                if (this.localArrowUI) {
                    Destroy(this.localArrowUI.gameObject);
                    this.localArrowUI = undefined;
                }
                return;
            }
            if (!this.localArrowUI) this.localArrowUI = ArrowUI.Create(target);
            else this.localArrowUI.SetTarget(target);
        });
        this.onQuestStateFired.client.OnServerEvent((quest, key, data) => this.RunQuestFunctionClient(quest, key, data));
        this.onQuestTaskStateFired.client.OnServerEvent((quest, task, key, data) => this.RunQuestTaskFunctionClient(quest, task, key, data));
        this.onQuestTaskProgressChanged.client.OnServerEvent((quest, task, data) => {
            const displayText = this.GetProgressDisplayClient(quest, task, data);
        });
        this.onSetTask.client.OnServerEvent((quest, task) => {
            if (!quest) {
                this.task = undefined;
                return;
            }
            this.task = this.quests.get(quest)!.tasks[task!]!;
        });
    }

    public Update(dt: number): void {
        if ($SERVER) {
            this.data.forEach((data, userId) => {
                const player = Airship.Players.FindByUserId(userId);
                if (!player || !data.activeQuest) return;
                this.quests.get(data.activeQuest)?.tasks[data.quests[data.activeQuest].activeTask].UpdateServer(dt, player, data.quests[data.activeQuest]);
            });
            return;
        }
        this.task?.UpdateClient(dt, Game.localPlayer);
    }

    @Client()
    public RunQuestFunctionClient(quest: string, key: string, data: QuestData): void {
        (this.quests.get(quest)![key as keyof Quest] as (player: Player, data: QuestData) => void)(Game.localPlayer, data);
    }

    @Client()
    public RunQuestTaskFunctionClient(quest: string, task: number, key: string, data: QuestData): void {
        (this.quests.get(quest)!.tasks[task][key as keyof QuestTask] as (player: Player, data: QuestData) => void)(Game.localPlayer, data);
    }

    @Client()
    public GetProgressDisplayClient(quest: string, task: number, data: QuestData): string {
        return this.quests.get(quest)!.tasks[task].DisplayClient(Game.localPlayer, data);
    }

    @Server()
    public AddPlayer(player: Player, data: PlayerQuestData): void {
        this.data.set(player.userId, data);
        task.delay(5, () => {
            if (!data.activeQuest) return;
            const questTask = this.quests.get(data.activeQuest)?.tasks[data.quests[data.activeQuest].activeTask];
            if (!questTask) return;
            this.onSetTask.server.FireClient(player, data.activeQuest, data.quests[data.activeQuest].activeTask);
            this.quests.get(data.activeQuest)!.tasks[data.quests[data.activeQuest].activeTask].OnStartedServer(player, data.quests[data.activeQuest]);
            this.onQuestTaskStateFired.server.FireClient(player, data.activeQuest, data.quests[data.activeQuest].activeTask, "OnStartedClient", data.quests[data.activeQuest]);
        })
    }

    @Server()
    public RemovePlayer(player: Player): PlayerQuestData {
        const data = this.GetPlayerData(player);
        if (data.activeQuest) data.quests[data.activeQuest].temp = undefined;
        this.data.delete(player.userId);
        return data;
    }

    @Server()
    public GetPlayerData(player: Player): PlayerQuestData {
        const data = this.data.get(player.userId);
        if (!data) throw error(`Cannot find quest data for user: ${player.username}`);
        return data;
    }

    @Server()
    public StartQuest(player: Player, name: string): void {
        const data = this.GetPlayerData(player);
        const quest = this.quests.get(name);
        if (!quest) return;
        data.activeQuest = quest.internalName;
        if (quest.internalName in data) {
            if (!data.quests[quest.internalName].completed) return;
        }
        data.quests[quest.internalName] = new QuestData();
        quest.OnStartedServer(player, data.quests[quest.internalName]);
        this.onQuestStateFired.server.FireClient(player, name, "OnStartedClient", data.quests[quest.internalName]);
        this.NextQuestTask(player);
    }

    @Server()
    public NextQuestTask(player: Player): void {
        const data = this.GetPlayerData(player);
        if (!data.activeQuest) return;
        const quest = this.quests.get(data.activeQuest);
        if (!quest) return;
        if (quest.internalName in data) return;

        const task = quest.tasks[data.quests[quest.internalName].activeTask];

        if (data.quests[quest.internalName].activeTask >= 0) {
            task.OnFinishedServer(player, data.quests[quest.internalName]);
            this.onQuestTaskStateFired.server.FireClient(player, data.activeQuest, data.quests[quest.internalName].activeTask, "OnFinishedClient", data.quests[quest.internalName]);
        }

        data.quests[quest.internalName].activeTask += 1;

        if (data.quests[quest.internalName].activeTask >= quest.tasks.size()) {
            quest.OnFinishedServer(player, data.quests[quest.internalName]);
            this.onQuestStateFired.server.FireClient(player, quest.internalName, "OnFinishedClient", data.quests[quest.internalName]);
            data.quests[quest.internalName].completed = true;
            this.onSetTask.server.FireClient(player, undefined, undefined);
            data.activeQuest = undefined;
            return;
        }

        const nextTask = quest.tasks[data.quests[quest.internalName].activeTask];

        nextTask.OnStartedServer(player, data.quests[quest.internalName]);
        this.onQuestTaskStateFired.server.FireClient(player, data.activeQuest, data.quests[quest.internalName].activeTask, "OnStartedClient", data.quests[quest.internalName]);
        this.onSetTask.server.FireClient(player, data.activeQuest, data.quests[data.activeQuest].activeTask);
    }
}

export class QuestData {
    public completed: boolean = false;
    public data: unknown = undefined;
    public temp: unknown = undefined;

    public activeTask: number;

    public constructor(task: number = -1) {
        this.activeTask = task;
    }
}

export interface PlayerQuestData {
    activeQuest: string | undefined,
    quests: {
        [name: string]: QuestData,
    }
}

export interface Quest {
    internalName: string;
    title: string;
    description: string;
    tasks: QuestTask[];
    OnStartedServer(player: Player, data: QuestData): void;
    OnStartedClient(player: Player, data: QuestData): void;
    OnFinishedServer(player: Player, data: QuestData): void;
    OnFinishedClient(player: Player, data: QuestData): void;
}

export interface QuestTask {
    title: string;
    description: string;
    clientSided: boolean;
    OnStartedServer(player: Player, data: QuestData): void;
    OnStartedClient(player: Player, data: QuestData): void;
    OnFinishedServer(player: Player, data: QuestData): void;
    OnFinishedClient(player: Player, data: QuestData): void;
    UpdateServer(dt: number, player: Player, data: QuestData): void;
    UpdateClient(dt: number, player: Player): void;
    DisplayClient(player: Player, data: QuestData): string;
}