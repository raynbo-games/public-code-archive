import ProximityPrompt from "@Easy/Core/Shared/Input/ProximityPrompts/ProximityPrompt";
import { NetworkSignal } from "@Easy/Core/Shared/Network/NetworkSignal";
import PlotManager from "./Plot/PlotManager";

@AirshipComponentMenu("Survival Island/Behaviors/Door")
export default class Door extends AirshipBehaviour {
    public proximity: ProximityPrompt;
    public door: Transform;
    public static toggleDoor = new NetworkSignal<number>("Door.toggleDoor");
    private restingRot: Quaternion;

    @NonSerialized()
    public isOpen: boolean = false;

    public Awake(): void {
        this.restingRot = this.door.localRotation;
        if ($CLIENT) {
            this.proximity.onActivated.Connect(() => {
                const id = this.gameObject.GetComponent<NetworkIdentity>()?.netId;
                if (!id) return;
                Door.toggleDoor.client.FireServer(id);
            });
        }
    }
    
    @Server()
    public static InitializeServer(): void {
        this.toggleDoor.server.OnClientEvent((player, id) => {
            const plot = PlotManager.Get().GetPlotFromBlockId(id);
            if (!plot) return print("no plot");
            if (plot.owner !== player) return print("Invalid owner");
            const block = plot.blocks.find((block) => block.GetComponent<NetworkIdentity>()?.netId === id);
            const door = block?.GetAirshipComponent<Door>();
            if (!door) return print("no door");
            door.Toggle();
        })
    }

    @Server()
    public Toggle(): void {
        const rot = this.door.localRotation.eulerAngles;
        if (!this.isOpen) {
            this.door.localRotation = Quaternion.Euler(rot.x, rot.y, -100);
        } else {
            this.door.localRotation = this.restingRot;
        }
        this.isOpen = !this.isOpen;
    }
}