import GameManager from "Code/GameManager/GameManager";
import PlayerInfoGui from "./PlayerInfoGui";
import RoundGui from "./RoundGui";
import LoadingScreenGui from "./LoadingScreenGui";
import RoundResultsGui from "./RoundResultsGui";
import ToolbarGui from "./ToolbarGui";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import RoundManager from "Code/GameManager/RoundManager";
import BlockSelectionGui from "./BlockSelectionGui";
import ShopGui from "./ShopGui";
import { Game } from "@Easy/Core/Shared/Game";
import TaskGui from "./TaskGui";
import QuestManager from "Code/PlayerActionManager/QuestManager";
import SaveMenuGui from "./SaveMenuGui";
import SystemManager from "Code/SystemManager/SystemManager";

export interface IMenu {
    Shutdown(): void;
}

@AirshipComponentMenu("Survival Island/Singletons/Player Gui")
export default class PlayerGui extends AirshipSingleton {
    public pingText: TMP_Text;
    public roundGui: RoundGui;
    public playerInfoGui: PlayerInfoGui;
    public roundResultsGui: RoundResultsGui;
    public loadingScreenGui: LoadingScreenGui;
    public toolbarGui: ToolbarGui;
    public buildToolbarGui: ToolbarGui;
    public blockSelectionGui: BlockSelectionGui;
    public saveGui: SaveMenuGui;
    public taskGui: TaskGui;
    public shopGui: ShopGui;
    public unlockMouseInfo: GameObject;

    public lastTick: number = DateTime.now().TimestampMilliseconds;

    @NonSerialized()
    public activeToolbar: ToolbarGui;

    private bin = new Bin();

    public Awake(): void {
        if ($SERVER) return;
        GameManager.Get().WaitForLoaded();
        this.Reset();
        this.toolbarGui.Initialize();
        this.activeToolbar = this.toolbarGui;
        if (!Game.IsMobile()) this.unlockMouseInfo.SetActive(true);
    }

    @Client()
    public Reset(): void {
        this.bin.Clean();
        this.roundGui.Shutdown();
        this.playerInfoGui.Shutdown();
        this.roundResultsGui.Shutdown();
        this.blockSelectionGui.Shutdown();
        this.shopGui.Shutdown();
        this.taskGui.Shutdown();
        this.saveGui.Shutdown();

        this.bin.Add(RoundManager.Get().displayRoundResults.client.OnServerEvent((results) => {
            this.roundResultsGui.Initialize(results);
        }));

        this.bin.Add(QuestManager.Get().onSetTask.client.OnServerEvent((quest, task) => {
            this.taskGui.Shutdown();
            if (!quest) return;
            this.taskGui.Initialize();
            const t = QuestManager.Get().quests.get(quest)!.tasks[task!]!;
            this.taskGui.LoadTask(t.title, t.description, "");
        }));

        const t = QuestManager.Get().task;
        if (t) {
            this.taskGui.Initialize();
            this.taskGui.LoadTask(t.title, t.description, "");
        }

        this.roundGui.Initialize();
        this.playerInfoGui.Initialize();
    }

    @Client()
    public ToggleBuildMode(): void {
        this.Reset();
        this.toolbarGui.Shutdown();
        this.buildToolbarGui.Shutdown();
        if (this.activeToolbar === this.toolbarGui) {
            this.activeToolbar = this.buildToolbarGui;
            this.buildToolbarGui.Initialize();
        } else if (this.activeToolbar === this.buildToolbarGui) {
            this.activeToolbar = this.toolbarGui;
            this.toolbarGui.Initialize();
        }
    }

    @Client()
    public GetCenterPosition(): Vector3 {
        const rect = this.gameObject.GetComponent<RectTransform>()!;
        return rect.position;
    }

    public Update(): void {
        if (!$CLIENT) return;
        if (this.lastTick + 10000 > DateTime.now().TimestampMilliseconds) return;
        this.lastTick = DateTime.now().TimestampMilliseconds;
        const ping = SystemManager.Get().GetPing(8, 8);
        this.pingText.text = `Ping: ${ping}ms`;
    }
}