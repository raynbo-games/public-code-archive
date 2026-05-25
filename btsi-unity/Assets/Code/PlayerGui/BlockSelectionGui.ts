import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import { BlockList } from "Code/Data/BlockList";
import BlockSelectionSpotGui from "./BlockSelectionSpotGui";
import { ToolbarSlotType } from "Code/PlayerActionManager/PlayerActionManager";
import PlayerGui, { IMenu } from "./PlayerGui";
import { Mouse } from "@Easy/Core/Shared/UserInput";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Block Selection Gui")
export default class BlockSelectionGui extends AirshipBehaviour implements IMenu {
    public closeButton: GameObject;
    public spotPrefab: GameObject;
    public spotsContainer: Transform;
    public spots: GameObject[] = [];

    private bin = new Bin();

    @Client()
    public Initialize(): void {
        PlayerGui.Get().Reset();
        this.bin.Add(Mouse.AddUnlocker());
        BlockList.forEach((block) => {
            const spot = Instantiate(this.spotPrefab, this.spotsContainer);
            const component = spot.GetAirshipComponent<BlockSelectionSpotGui>()!;
            component.Initialize(block);
            this.spots.push(spot);
        });
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.closeButton, () => {
            PlayerGui.Get().buildToolbarGui.GetSlot(ToolbarSlotType.PickBlock).Deactivate();
        }));
        this.gameObject.SetActive(true);
    }

    @Client()
    public Shutdown(): void {
        this.bin.Clean();
        this.spots.forEach((spot) => Destroy(spot));
        this.gameObject.SetActive(false);
        PlayerGui.Get();
    }
}