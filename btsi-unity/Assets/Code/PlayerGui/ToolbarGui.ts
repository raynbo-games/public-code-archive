import { Game } from "@Easy/Core/Shared/Game";
import ToolbarSlotGui from "./ToolbarSlotGui";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import StatusBarGui from "../../AirshipPackages/@RaynboGames/Core/Code/StatusBarGui";
import PlayerManager from "Code/PlayerManager/PlayerManager";
import { PlayerLevels } from "Code/Data/PlayerLevels";
import { ToolbarSlotType } from "Code/PlayerActionManager/PlayerActionManager";
@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Toolbar Gui")
export default class ToolbarGui extends AirshipBehaviour {
    public slots: ToolbarSlotGui[] = [];
    public healthBar: StatusBarGui;
    public xpBar: StatusBarGui;

    public defaultSlot: ToolbarSlotGui | undefined;
    @NonSerialized()
    public activeSlot: ToolbarSlotGui | undefined = undefined;
    
    private bin = new Bin();

    @Client()
    public Initialize(): void {
        this.slots.forEach((slot) => {                  
            slot.Initialize(this);
        });
        this.bin.Add(Game.localPlayer.ObserveCharacter((character) => {
            if (!character) return;
            const charBin = new Bin();
            const updateHealth = (first: boolean = false) => {
                if (!first) {
                    this.healthBar.QueueUpdate(`${math.ceil(character.GetHealth())}/${character.GetMaxHealth()} HP`, math.ceil((character.GetHealth() / character.GetMaxHealth()) * 100));
                    return;
                } else { 
                    this.healthBar.Initialize(`${math.ceil(character.GetHealth())}/${character.GetMaxHealth()} HP`, math.ceil((character.GetHealth() / character.GetMaxHealth()) * 100));
                }
            }

            // Resets health bar and connects to update functions
            this.healthBar.Shutdown();
            updateHealth(true);
            const conn1 = character.onHealthChanged.Connect(() => updateHealth(true));
            charBin.Add(conn1);
            this.bin.Add(conn1);

            const updateXp = (first: boolean = false) => {
                const data = PlayerManager.Get().GetPlayerData(Game.localPlayer.userId);
                if (!data) return;
                const nextLevel = PlayerLevels.find(l => l.level === data.level + 1);
                if (!first) {
                    if (!nextLevel) return this.xpBar.QueueUpdate(`${math.ceil(data.xp)} XP`, 100);
                    this.xpBar.QueueUpdate(`${math.ceil(data.xp)}/${nextLevel.requiredXp} XP`, math.ceil((data.xp / nextLevel.requiredXp) * 100));
                    return;
                } else {
                    if (!nextLevel) return this.xpBar.Initialize(`${math.ceil(data.xp)} XP`, 100);
                    this.xpBar.Initialize(`${math.ceil(data.xp)}/${nextLevel.requiredXp} XP`, math.ceil((data.xp / nextLevel.requiredXp) * 100));
                    return;
                }
            }

            // Resets xp bar and connects to update functions
            this.xpBar.Shutdown();
            updateXp(true);
            const conn2 = PlayerManager.Get().localPlayerDataUpdated.Connect((key) => {
                if (key !== "xp" && key !== "level") return;
                updateXp();
            });
            charBin.Add(conn2);
            this.bin.Add(conn2);

            return () => charBin.Clean();
        }));
        this.gameObject.SetActive(true);
        this.defaultSlot?.Activate();

    }

    @Client()
    public Shutdown(): void {
        this.bin.Clean();
        this.activeSlot?.Deactivate();
        this.slots.forEach((slot) => {
            slot.Shutdown();
        });
        this.gameObject.SetActive(false);
    }

    @Client()
    public GetSlot(slotType: ToolbarSlotType): ToolbarSlotGui {
        return this.slots.find((s) => s.slotType === slotType)!;
    }
}