import GameManager from "Code/GameManager/GameManager";
import TooltipGui from "../TooltipGui";
import { Mouse } from "@Easy/Core/Shared/UserInput";
import { Game } from "@Easy/Core/Shared/Game";
import { Bin } from "@Easy/Core/Shared/Util/Bin";


export function CreateTooltip(title: string, text: string, parent: Transform, offset: number = 10): () => void {
    const bin = new Bin();
    const obj = Instantiate(GameManager.Get().guis.ToolTip, parent);
    const tooltip = obj.GetAirshipComponent<TooltipGui>()!;
    tooltip.Initialize(title, text);
    let position: Vector3 = parent.position.add(parent.localScale.div(2)).add(new Vector3(offset, offset, 0));
    if (Game.IsMobile()) {
        if (Input.touchCount > 0) {
            position = new Vector3(Input.touches[0].position.x + offset, Input.touches[0].position.y + offset, 0);
        }
    } else {
        position = Mouse.GetPositionVector3().add(new Vector3(offset, offset, 0));
        bin.Add(Mouse.onMoved.Connect((pos) => obj.transform.position = new Vector3(pos.x + offset, pos.y + offset, 0)));
    }
    obj.transform.position = position;
    return () => {
        bin.Clean();
        Destroy(obj);
    }
}