import { Player } from "@Easy/Core/Shared/Player/Player"
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import { AnimateUIElement } from "@RaynboGames/Core/Code/AnimateUIElement";
import IsWithinBounds from "@RaynboGames/Core/Code/IsWithinBounds";
import SoundManager, { SoundType } from "@RaynboGames/Core/Code/SoundManager";
import PlayerActionManager, { ToolbarSlotType } from "Code/PlayerActionManager/PlayerActionManager";
import PlayerActions from "Code/PlayerActionManager/PlayerActions";
import QuestManager, { Quest, QuestData } from "Code/PlayerActionManager/QuestManager";
import PlayerGui from "Code/PlayerGui/PlayerGui";
import PlayerManager from "Code/PlayerManager/PlayerManager";
import PlotManager from "Code/Plot/PlotManager";
import ResourceSpawner from "Code/ResourceSpawner";

export const QuestList: Quest[] = [
    {
        internalName: "tutorial",
        title: "Tutorial",
        description: "A basic walkthrough to help get you started.",
        tasks: [
            {
                title: "Arm Yourself",
                description: "Equip your sword by activating the first slot on your toolbar.",
                clientSided: true,
                OnStartedServer: function (player: Player, data: QuestData): void {

                },
                OnStartedClient: function (player: Player, data: QuestData): void {
                    if ($SERVER) return;
                    QuestManager.Get().localQuestData = AnimateUIElement(PlayerGui.Get().toolbarGui.GetSlot(ToolbarSlotType.Weapon).gameObject.GetComponent<RectTransform>()!, 1.1, 0.25);
                },
                OnFinishedServer: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedClient: function (player: Player, data: QuestData): void {
                    
                },
                DisplayClient: function (player: Player, data: QuestData): string {
                    return "";
                },
                UpdateServer(dt, player, data: QuestData) {
                    
                },
                UpdateClient(dt, player) {
                    if (PlayerActionManager.Get().activeToolbarSlot === ToolbarSlotType.Weapon) {
                        if ($CLIENT) SoundManager.Get().PlayAudioClient("Ding", SoundType.Interface);
                        (QuestManager.Get().localQuestData as undefined | (() => void))?.();
                        QuestManager.Get().onClientCompleteTask.client.FireServer();
                    }
                }
            },
            {
                title: "Mine Resources",
                description: "Go to a nearby resource and hit it with your sword.",
                clientSided: false,
                OnStartedServer: function (player: Player, data: QuestData): void {
                    PlayerActions.GetPlayer(player).Once("HitResource", () => {
                        if ($SERVER) SoundManager.Get().PlayAudio("Ding", SoundType.Interface, undefined, undefined, player);
                        if ($SERVER) QuestManager.Get().NextQuestTask(player);
                    });
                    const spawner = ResourceSpawner.spawners.filter((spawner) => spawner.model !== undefined).sort((a, b) => {
                        const pos = player.character?.movement.GetPosition();
                        if (!pos) return false;
                        return pos.Distance(a.transform.position) < pos.Distance(b.transform.position);
                    })[0];
                    if (spawner) {
                        QuestManager.Get().onTargetChanged.server.FireClient(player, spawner.transform.position.add(new Vector3(0, 1, 0)));
                    }
                },
                OnStartedClient: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedServer: function (player: Player, data: QuestData): void {
                    QuestManager.Get().onTargetChanged.server.FireClient(player, undefined);
                },
                OnFinishedClient: function (player: Player, data: QuestData): void {
                    
                },
                DisplayClient: function (player: Player, data: QuestData): string {
                    return "";
                },
                UpdateServer(dt, player, data) {
                    
                },
                UpdateClient(dt, player) {
                    
                }
            },
            {
                title: "Mine Resources",
                description: "Now keep hitting it until it breaks.",
                clientSided: false,
                OnStartedServer: function (player: Player, data: QuestData): void {
                    PlayerActions.GetPlayer(player).Once("BreakResource", () => {
                        if ($SERVER) SoundManager.Get().PlayAudio("Ding", SoundType.Interface, undefined, undefined, player);
                        if ($SERVER) QuestManager.Get().NextQuestTask(player);
                    });
                },
                OnStartedClient: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedServer: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedClient: function (player: Player, data: QuestData): void {
                    
                },
                DisplayClient: function (player: Player, data: QuestData): string {
                    return "";
                },
                UpdateServer(dt, player, data) {
                    
                },
                UpdateClient(dt, player) {
                    
                },
            },
            {
                title: "Return To Base",
                description: "Hit the house icon to teleport back to base.",
                clientSided: false,
                OnStartedServer: function (player: Player, data: QuestData): void {
                    if ($CLIENT) return;
                    QuestManager.Get().onTargetChanged.server.FireClient(player, PlotManager.Get().GetPlayerPlot(player)!.gameObject.transform.position.add(new Vector3(0, 1, 0)));
                },
                OnStartedClient: function (player: Player, data: QuestData): void {
                    if ($SERVER) return;
                    QuestManager.Get().localQuestData = AnimateUIElement(PlayerGui.Get().roundGui.homeButton.gameObject.GetComponent<RectTransform>()!, 1.1, 0.25);
                },
                OnFinishedServer: function (player: Player, data: QuestData): void {
                    QuestManager.Get().onTargetChanged.server.FireClient(player, undefined);
                },
                OnFinishedClient: function (player: Player, data: QuestData): void {
                    (QuestManager.Get().localQuestData as undefined | (() => void))?.();
                },
                DisplayClient: function (player: Player, data: QuestData): string {
                    return "";
                },
                UpdateServer(dt, player, data) {
                    if ($CLIENT) return;
                    const pos = player.character?.movement.GetPosition();
                    if (!pos) return;
                    if (IsWithinBounds(pos, PlotManager.Get().GetPlayerPlot(player)!.gameObject.transform.position, new Vector3(20, 20, 20))) {
                        if ($SERVER) SoundManager.Get().PlayAudio("Ding", SoundType.Interface, undefined, undefined, player);
                        QuestManager.Get().NextQuestTask(player);
                    }
                },
                UpdateClient(dt, player) {
                    
                },
            },
            {
                title: "Enter Build Mode",
                description: "Enter build mode by activating the slot with the hammer icon.",
                clientSided: true,
                OnStartedServer: function (player: Player, data: QuestData): void {

                },
                OnStartedClient: function (player: Player, data: QuestData): void {
                    if ($SERVER) return;
                    QuestManager.Get().localQuestData = AnimateUIElement(PlayerGui.Get().toolbarGui.GetSlot(ToolbarSlotType.BuildMode).gameObject.GetComponent<RectTransform>()!, 1.1, 0.25);
                },
                OnFinishedServer: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedClient: function (player: Player, data: QuestData): void {
                    
                },
                DisplayClient: function (player: Player, data: QuestData): string {
                    return "";
                },
                UpdateServer(dt, player, data) {
                    
                },
                UpdateClient(dt, player) {
                    if (PlayerActionManager.Get().activeToolbarSlot === ToolbarSlotType.EnablePlacement) {
                        if ($CLIENT) SoundManager.Get().PlayAudioClient("Ding", SoundType.Interface);
                        (QuestManager.Get().localQuestData as undefined | (() => void))?.();
                        QuestManager.Get().onClientCompleteTask.client.FireServer();
                    }
                }
            },
            {
                title: "Select A Block",
                description: "Select a block by activating the slot with the 3 lines icon.",
                clientSided: true,
                OnStartedServer: function (player: Player, data: QuestData): void {
                    
                },
                OnStartedClient: function (player: Player, data: QuestData): void {
                    if ($SERVER) return;
                    QuestManager.Get().localQuestData = AnimateUIElement(PlayerGui.Get().buildToolbarGui.GetSlot(ToolbarSlotType.PickBlock).gameObject.GetComponent<RectTransform>()!, 1.1, 0.25);
                },
                OnFinishedServer: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedClient: function (player: Player, data: QuestData): void {
                    
                },
                DisplayClient: function (player: Player, data: QuestData): string {
                    return "";
                },
                UpdateServer(dt, player, data) {
                    
                },
                UpdateClient(dt, player) {
                    if ($SERVER) return;
                    if (PlayerGui.Get().blockSelectionGui.gameObject.activeSelf) {
                        SoundManager.Get().PlayAudioClient("Ding", SoundType.Interface);
                        (QuestManager.Get().localQuestData as undefined | (() => void))?.();
                        QuestManager.Get().onClientCompleteTask.client.FireServer();
                    }
                },
            },
            {
                title: "Place A Block",
                description: "Place a block by using your lmb or action button on mobile.",
                clientSided: false,
                OnStartedServer: function (player: Player, data: QuestData): void {
                    PlayerActions.GetPlayer(player).Once("PlaceBlock", () => {
                        if ($SERVER) SoundManager.Get().PlayAudio("Ding", SoundType.Interface, undefined, undefined, player);
                        if ($SERVER) QuestManager.Get().NextQuestTask(player);
                    });
                },
                OnStartedClient: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedServer: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedClient: function (player: Player, data: QuestData): void {
                    
                },
                DisplayClient: function (player: Player, data: QuestData): string {
                    return "";
                },
                UpdateServer(dt, player, data) {
                    
                },
                UpdateClient(dt, player) {
                    
                },
            },
            {
                title: "Exit Build Mode",
                description: "Exit build mode by activating the slot with the door icon.",
                clientSided: true,
                OnStartedServer: function (player: Player, data: QuestData): void {

                },
                OnStartedClient: function (player: Player, data: QuestData): void {
                    if ($SERVER) return;
                    QuestManager.Get().localQuestData = AnimateUIElement(PlayerGui.Get().buildToolbarGui.GetSlot(ToolbarSlotType.BuildMode).gameObject.GetComponent<RectTransform>()!, 1.1, 0.25);
                },
                OnFinishedServer: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedClient: function (player: Player, data: QuestData): void {
                    
                },
                DisplayClient: function (player: Player, data: QuestData): string {
                    return "";
                },
                UpdateServer(dt, player, data) {
                    
                },
                UpdateClient(dt, player) {
                    if (PlayerActionManager.Get().activeToolbarSlot === ToolbarSlotType.Weapon) {
                        if ($CLIENT) SoundManager.Get().PlayAudioClient("Ding", SoundType.Interface);
                        (QuestManager.Get().localQuestData as undefined | (() => void))?.();
                        QuestManager.Get().onClientCompleteTask.client.FireServer();
                    }
                }
            },
            {
                title: "Time To Fight",
                description: "Use your sword to hit a monster.",
                clientSided: false,
                OnStartedServer: function (player: Player, data: QuestData): void {
                    PlayerActions.GetPlayer(player).Once("HitBot", () => {
                        if ($SERVER) SoundManager.Get().PlayAudio("Ding", SoundType.Interface, undefined, undefined, player);
                        if ($SERVER) QuestManager.Get().NextQuestTask(player);
                    });
                },
                OnStartedClient: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedServer: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedClient: function (player: Player, data: QuestData): void {
                    
                },
                DisplayClient: function (player: Player, data: QuestData): string {
                    return "";
                },
                UpdateServer(dt, player, data) {
                   
                },
                UpdateClient(dt, player) {
                    
                },
            },
            {
                title: "Finish Him!",
                description: "Finish off a monster.",
                clientSided: false,
                OnStartedServer: function (player: Player, data: QuestData): void {
                    PlayerActions.GetPlayer(player).Once("KillBot", () => {
                        if ($SERVER) SoundManager.Get().PlayAudio("Ding", SoundType.Interface, undefined, undefined, player);
                        if ($SERVER) QuestManager.Get().NextQuestTask(player);
                    });
                },
                OnStartedClient: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedServer: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedClient: function (player: Player, data: QuestData): void {
                    
                },
                DisplayClient: function (player: Player, data: QuestData): string {
                    return "";
                },
                UpdateServer(dt, player, data) {
                   
                },
                UpdateClient(dt, player) {
                    
                },
            },
            {
                title: "Upgrading Items",
                description: "Hit the shop icon to teleport to the stores",
                clientSided: false,
                OnStartedServer: function (player: Player, data: QuestData): void {
                    QuestManager.Get().onTargetChanged.server.FireClient(player, new Vector3(-43, 11, 0));
                },
                OnStartedClient: function (player: Player, data: QuestData): void {
                    if ($SERVER) return;
                    QuestManager.Get().localQuestData = AnimateUIElement(PlayerGui.Get().roundGui.storeButton.gameObject.GetComponent<RectTransform>()!, 1.1, 0.25);
                },
                OnFinishedServer: function (player: Player, data: QuestData): void {
                    QuestManager.Get().onTargetChanged.server.FireClient(player, undefined);
                },
                OnFinishedClient: function (player: Player, data: QuestData): void {
                    (QuestManager.Get().localQuestData as undefined | (() => void))?.();
                },
                DisplayClient: function (player: Player, data: QuestData): string {
                    return "";
                },
                UpdateServer(dt, player, data) {
                    if ($CLIENT) return;
                    const pos = player.character?.movement.GetPosition();
                    if (!pos) return;
                    if (IsWithinBounds(pos, new Vector3(-43, 11, 0), new Vector3(20, 20, 20))) {
                        if ($SERVER) SoundManager.Get().PlayAudio("Ding", SoundType.Interface, undefined, undefined, player);
                        QuestManager.Get().NextQuestTask(player);
                    }
                },
                UpdateClient(dt, player) {
                    
                },
            },
            {
                title: "Buy An Item",
                description: "Buy an item in one of the shops",
                clientSided: false,
                OnStartedServer: function (player: Player, data: QuestData): void {
                    const complete = () => {
                        WaitFrame();
                        if ($SERVER) SoundManager.Get().PlayAudio("Ding", SoundType.Interface, undefined, undefined, player);
                        if ($SERVER) QuestManager.Get().NextQuestTask(player);
                    }
                    if (PlayerManager.Get().GetPlayerDataValue(player.userId, "unlockedHealthItems").size() > 1) return complete();
                    if (PlayerManager.Get().GetPlayerDataValue(player.userId, "unlockedWeapons").size() > 1) return complete();
                    PlayerActions.GetPlayer(player).Once("BuyItem", () => complete());
                },
                OnStartedClient: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedServer: function (player: Player, data: QuestData): void {
                    
                },
                OnFinishedClient: function (player: Player, data: QuestData): void {
                    
                },
                DisplayClient: function (player: Player, data: QuestData): string {
                    return "";
                },
                UpdateServer(dt, player, data) {
                    
                },
                UpdateClient(dt, player) {
                    
                },
            },
        ],
        OnStartedServer: function (player: Player, data: QuestData): void {
            
        },
        OnStartedClient: function (player: Player, data: QuestData): void {
            
        },
        OnFinishedServer: function (player: Player, data: QuestData): void {
            
        },
        OnFinishedClient: function (player: Player, data: QuestData): void {
            
        }
    }
]