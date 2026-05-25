import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { CanvasAPI } from "@Easy/Core/Shared/Util/CanvasAPI";
import { Block } from "Code/Data/BlockList";
import ResourceManager from "Code/Data/ResourceManager";
import PlayerActionManager, { ToolbarSlotType } from "Code/PlayerActionManager/PlayerActionManager";
import PlayerGui from "./PlayerGui";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Block Selection Spot Gui")
export default class BlockSelectionSpotGui extends AirshipBehaviour {
    public blockImage: RawImage;
    public blockNameText: TMP_Text;
    public resourceCostText: TMP_Text;
    public hpText: TMP_Text;
    public background: GameObject;

    private bin = new Bin();

    @Client()
    public Initialize(block: Block): void {
        this.blockImage.texture = ResourceManager.Get().icons.get(block.name)!;
        this.blockNameText.text = block.name;
        this.resourceCostText.text = `$${block.resourceCost}`;
        this.hpText.text = `${block.maxHealth} HP`;
        this.bin.AddEngineEventConnection(CanvasAPI.OnClickEvent(this.background, () => {
            PlayerActionManager.Get().selectedBlock = block.name;
            const slot = PlayerGui.Get().buildToolbarGui.GetSlot(ToolbarSlotType.EnablePlacement);
            slot.Activate();
            const icon = slot.transform.FindChild("Icon").GetComponent<RawImage>();
            if (icon) icon.texture = ResourceManager.Get().icons.get(block.name)!;
        }));
    }

    protected OnDestroy(): void {
        this.bin.Clean();
    }
}