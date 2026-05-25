import { TweenEasingFunction } from "@Easy/Core/Shared/Tween/EasingFunctions";
import { LuauTween, Tween } from "@Easy/Core/Shared/Tween/Tween";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";

/**
 * Animates a ui element
 * @param elementTransform The element to change size of
 * @param sizeMult The size multiplier to grow by
 * @param t The time the transition takes
 * @returns The shrink function
 */
export function AnimateUIElement(elementTransform: RectTransform, sizeMult: number = 1.1, t: number = 0.2): () => void {
    const originalScale = elementTransform.localScale;
    let tween: LuauTween<number> | undefined = undefined;

    const update = (grow: boolean) => {
        tween = Tween.Number(TweenEasingFunction.Linear, t, (scale) => {
            elementTransform.localScale = new Vector3(originalScale.x * scale, originalScale.y * scale, elementTransform.localScale.z);
        }, grow ? 1 : sizeMult, grow ? sizeMult : 1);
        while (tween.IsPlaying()) WaitFrame();
        if (tween) update(!grow);
    }

    task.defer(() => update(true));

    return () => {
        tween?.Cancel();
        tween = undefined;
        task.defer(() => update(true));
    }
}