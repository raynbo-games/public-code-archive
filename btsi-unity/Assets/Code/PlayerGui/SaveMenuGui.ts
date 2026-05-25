import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import { Mouse } from "@Easy/Core/Shared/UserInput";
import PlayerGui, { IMenu } from "./PlayerGui";
import GameManager from "Code/GameManager/GameManager";
import ObjectUtils from "@Easy/Core/Shared/Util/ObjectUtils";
import PlotManager from "Code/Plot/PlotManager";
import SaveSlotGui from "./SaveSlotGui";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Save Menu Gui")
export default class SaveMenuGui extends AirshipBehaviour implements IMenu {
    public closeButton: GameObject;
    public savePrefab: GameObject;
    public itemContainer: Transform;
    public items: GameObject[] = [];

    public repairButton: GameObject;
    public repairText: TMP_Text;

    private bin = new Bin();

    @Client()
    public Initialize(): void {
        const data = GameManager.Get().clientRequestSaveData.client.FireServer();
        if (!data) return;
        PlayerGui.Get().Reset();
        if (this.gameObject.activeSelf) return;
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.closeButton, () => {
            this.Shutdown();
        }));
        const repairCost = PlotManager.Get().getRepairCost.client.FireServer();
        if (!repairCost) {
            this.repairButton.SetActive(false);
        } else {
            this.repairButton.SetActive(true);
            this.repairText.text = `Repair plot for ${math.round(repairCost)} resources`;
            this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.repairButton, () => {
                PlotManager.Get().repair.client.FireServer();
                PlayerGui.Get().Reset();
            }));
        }
        ObjectUtils.keys(data.saves).forEach((key) => {
            const save = data.saves[key];
            const obj = Instantiate(this.savePrefab, this.itemContainer);
            obj.GetAirshipComponent<SaveSlotGui>()?.Initialize(tostring(key), save.placedBlocks.size(), save.value);
            this.items.push(obj);
        });

        this.bin.Add(Mouse.AddUnlocker());
        this.gameObject.SetActive(true);
    }

    @Client()
    public Shutdown(): void {
        this.bin.Clean();
        this.items.forEach((item) => Destroy(item));
        this.gameObject.SetActive(false);
    }
}