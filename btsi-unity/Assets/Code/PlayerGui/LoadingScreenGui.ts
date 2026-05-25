import StatusBarGui from "../../AirshipPackages/@RaynboGames/Core/Code/StatusBarGui";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Loading Screen Gui")
export default class LoadingScreenGui extends AirshipBehaviour {
    public bar: StatusBarGui;

    @Client()
    public Initialize(): void {
        this.gameObject.SetActive(true);
        this.bar.Initialize("Loading...", 0);
    }

    @Client()
    public UpdateStatus(status: string, percentage: number): void {
        this.bar.QueueUpdate(status, percentage);
    }

    @Client()
    public EndLoad(): void {
        this.bar.Shutdown()
        this.gameObject.SetActive(false);
    }
}