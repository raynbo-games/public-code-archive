import { TweenEasingFunction } from "@Easy/Core/Shared/Tween/EasingFunctions";
import { Tween } from "@Easy/Core/Shared/Tween/Tween";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";

/**
 * Resizes a ui element
 * @param elementTransform The element to change size of
 * @param sizeMult The size multiplier to grow by
 * @param t The time the transition takes
 * @returns The shrink function
 */
export function ResizeUIElement(elementTransform: RectTransform, size: Vector3, t: number = 0.2): Promise<void> {
    return new Promise<void>((resolve, reject, onCancel) => {
        const tween = Tween.Vector3(TweenEasingFunction.Linear, t, (scale) => {
            elementTransform.localScale = new Vector3(scale.x, scale.y, scale.z);
        }, elementTransform.localScale, size);

        onCancel(() => {
            if (tween.IsPlaying()) tween.Cancel();
            elementTransform.localScale = size;
        });
        
        while (tween.IsPlaying()) WaitFrame();
        resolve();
    });

}