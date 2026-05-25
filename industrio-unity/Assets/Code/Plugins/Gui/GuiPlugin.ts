import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import Plugin from "Code/PluginManager/Plugin";
import { PluginPriorities } from "../PluginPriorities";
import EventPlugin from "../Event/EventPlugin";
import GuiAssetContainer from "./GuiAssetContainer";
import LoadingGui from "./Components/LoadingGui";
import GameManager from "Code/GameManager/GameManager";
import { ConditionalPluginMethod } from "Code/Utility/Decorators";
import { Game } from "@Easy/Core/Shared/Game";
import SoundPlugin, { SoundType } from "../Sound/SoundPlugin";
import { Airship } from "@Easy/Core/Shared/Airship";
import { HitBlockEvent } from "../Event/Events";
import BlockGui from "./Components/BlockGui";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { Blocks } from "Code/Data/Build/Blocks";
import SectorPlugin from "../Sector/SectorPlugin";

export default class GuiPlugin extends Plugin {
    public readonly priority: number = PluginPriorities.Gui;
    public readonly tick: number = 0;
    protected readonly dependencies: Constructor<Plugin>[] = [EventPlugin, SoundPlugin, SectorPlugin];

    public guis: GuiAssetContainer;
    public active: GameObject[] = [];
    public loadingScreen?: LoadingGui;
    public coreGui?: GameObject;
    public blockUis: BlockGui[] = [];

    private bin = new Bin();
    
    public constructor() {
        super()
        this.guis = GameManager.Get().guis;
    }

    @ConditionalPluginMethod(Game.IsClient())
    public StartLoading(status: string, percentage: number, actionText: string): LoadingGui {
        Airship.Chat.SetUIEnabled(false);
        this.CloseCore();
        if (this.loadingScreen) {
            this.loadingScreen.UpdateStatus(status, percentage);
            this.loadingScreen.actionText.text = actionText;
            return this.loadingScreen;
        }
        const gui = Instantiate(this.guis.LoadingGui, GameManager.Get().transform).GetAirshipComponent<LoadingGui>()!;
        this.loadingScreen = gui;
        this.active.push(gui.gameObject);
        gui.Initialize(status, percentage, actionText);
        return gui;
    }

    @ConditionalPluginMethod(Game.IsClient())
    public OpenCore(): void {
        if (this.coreGui) return;
        this.coreGui = Instantiate(this.guis.CoreGui, GameManager.Get().transform);
        this.bin.Add(this.GetRef(EventPlugin).onEventOutput.Connect((input, res) => {
            res.then((o) => {
                if (input.type === "hit-block") {
                    const output = o as HitBlockEvent["output"];
                    if (!output) return;
                    let gui: BlockGui | undefined = this.blockUis.find((g) => g.position === output.position);
                    if (!gui) {
                        this.blockUis.forEach((gui2) => Destroy(gui2.gameObject));
                        this.blockUis.clear();
                        gui = Instantiate(this.guis.BlockGui, GameManager.Get().transform).GetAirshipComponent<BlockGui>()!;
                        gui.Initialize(output.position, input.normal, output.health, output.lastHealth, Blocks.FromID(output.block)!.health);
                        this.bin.Add(gui.onDestroy.Connect(() => this.blockUis.remove(this.blockUis.indexOf(gui!))));
                        this.blockUis.push(gui);
                    } else {
                        gui.UpdateHealth(output.health);
                    }
                }
            });
        }));
    }

    @ConditionalPluginMethod(Game.IsClient())
    public CloseCore(): void {
        if (!this.coreGui) return;
        this.bin.Clean();
        Destroy(this.coreGui);
        this.coreGui = undefined;
    }

    @ConditionalPluginMethod(Game.IsClient())
    public EndLoading(): void {
        const gui = this.loadingScreen;
        if (gui) {
            gui.UpdateStatus("Finished", 100);
            gui.statusBar.WaitForIdle();
            this.GetRef(SoundPlugin).PlayAudioClient("Ding", SoundType.Interface);
            task.wait(1);
            this.active.remove(this.active.indexOf(gui.gameObject));
            Destroy(gui.gameObject);
            this.loadingScreen = undefined;
        }
        this.OpenCore();
        Airship.Chat.SetUIEnabled(true);
    }

    @ConditionalPluginMethod(Game.IsClient())
    protected Shutdown(): void {
        this.active.forEach((obj) => Destroy(obj));
    }
}