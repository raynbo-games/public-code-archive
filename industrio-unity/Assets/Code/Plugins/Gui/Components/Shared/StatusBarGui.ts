import { TweenEasingFunction } from "@Easy/Core/Shared/Tween/EasingFunctions";
import { LuauTween, Tween } from "@Easy/Core/Shared/Tween/Tween";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";

@AirshipComponentMenu("Industrio/Gui/Shared/Status Bar")
export default class StatusBarGui extends AirshipBehaviour {
    @Tooltip("The text for status display.")
    public statusText: TMP_Text;
    @Tooltip("The text for percentage display.")
    public percentageText: TMP_Text;
    @Tooltip("The bar used to display percentage.")
    public bar: RectTransform;
    @Tooltip("The number in seconds for each update.")
    public tweenSpeed: number = 0.2;

    private barPosX: number;
    private barSizeX: number;
    private barScaleX: number;
    private lastPercent: number = 0;
    private tween: LuauTween<number> | undefined = undefined;

    @NonSerialized()
    public isUpdating = true;

    private updates: {
        status: string,
        percentage: number,
    }[] = [];

    /**
     * Initializes the bar to start on an existing value and store constants.
     * @param status The starting status of the bar.
     * @param percentage The starting percentage of the bar.
     */
    @Client()
    public Initialize(status: string, percentage: number): void {
        if (this.statusText) this.statusText.text = status;

        if (!this.barScaleX) this.barScaleX = this.bar.localScale.x;
        if (!this.barSizeX) this.barSizeX = RectTransformUtility.PixelAdjustRect(this.bar, this.gameObject.GetComponentInParent<Canvas>()!).size.x;
        if (!this.barPosX) this.barPosX = this.bar.localPosition.x - this.barSizeX / 2;
        this.gameObject.SetActive(true);
        this.UpdateBar(percentage);
    }

    /**
     * Queues an update to the status that will run after all previous updates.
     * @param status The text status to display on the left.
     * @param percentage The percentage between 0 and 100 to display on the right.
     */
    @Client()
    public QueueUpdate(status: string, percentage: number): void {
        this.updates.push({
            status: status,
            percentage: percentage,
        });
        this.isUpdating = true;
    }

    /**
     * Updates the bar size and percentage display.
     * @param percentage The percentage between 0 and 100.
     */
    @Client()
    private UpdateBar(percentage: number): void {
        if (this.percentageText) this.percentageText.text = `${math.round(percentage)}%`;
        const barScaleX = this.barScaleX / 100 * percentage;
        this.bar.localPosition = new Vector3(this.barPosX + this.barSizeX / 2 * barScaleX, this.bar.localPosition.y, this.bar.localPosition.z);
        this.bar.localScale = new Vector3(barScaleX, this.bar.localScale.y, this.bar.localScale.z);
    }

    /**
     * Runs an update to the status and bar display.
     * @param status The status to set on the left.
     * @param percentage The target percentage for the tween.
     */
    @Client()
    private UpdateStatus(status: string, percentage: number): void {
        if (this.statusText) this.statusText.text = status;

        this.UpdateBar(this.lastPercent);
        this.tween = Tween.Number(TweenEasingFunction.Linear, this.tweenSpeed, (percentage) => {
            this.UpdateBar(percentage);
        }, this.lastPercent, percentage);

        this.tween.OnCompleted.Once(() => {
            this.tween = undefined;
            this.lastPercent = percentage;
        });
    }

    /**Clears all pending updates and resets the display. */
    @Client()
    public Shutdown(): void {
        this.updates.clear();
        this.tween?.Cancel();
        this.tween = undefined;
        this.gameObject.SetActive(false);
    }

    /**Runs the next update in the queue if there is not one currently running. */
    public Update(dt: number): void {
        if ($SERVER) return; // This is client only.
        if (this.tween) return;
        const nextUpdate = this.updates.shift();
        if (!nextUpdate) {
            this.isUpdating = false;
            return;
        }
        this.UpdateStatus(nextUpdate.status, nextUpdate.percentage);
    }

    protected OnDestroy(): void {
        if ($CLIENT) this.Shutdown();
    }

    public WaitForIdle(): void {
        while (this.isUpdating) WaitFrame();
    }
}