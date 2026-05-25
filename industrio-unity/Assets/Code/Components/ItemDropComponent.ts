import { Airship } from "@Easy/Core/Shared/Airship";
import ProximityPrompt from "@Easy/Core/Shared/Input/ProximityPrompts/ProximityPrompt";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { Signal } from "@Easy/Core/Shared/Util/Signal";
import { Items } from "Code/Data/Build/Items";
import PluginManager from "Code/PluginManager/PluginManager";
import EventPlugin from "Code/Plugins/Event/EventPlugin";
import PlayersPlugin from "Code/Plugins/Players/PlayersPlugin";
import SectorPlugin from "Code/Plugins/Sector/SectorPlugin";
import ZonePlugin from "Code/Plugins/Sector/Zone/ZonePlugin";

@AirshipComponentMenu("Industrio/Components/Item Drop")
export default class ItemDropComponent extends AirshipBehaviour {
    @NonSerialized()
    public itemId: number;
    @NonSerialized()
    public ownerId?: string;
    @NonSerialized()
    public isPickedUp: boolean = false;
    public zone: ZonePlugin;
    @NonSerialized()
    public boundsRoot: Vector3;
    @NonSerialized()
    public bounds: number;
    @NonSerialized()
    public boundsOffsetY: number;
    public onPickup = new Signal();

    public prompt: ProximityPrompt;

    private bin = new Bin();

    public InitializeServer(itemId: number, zone: ZonePlugin): void {
        this.zone = zone;
        this.bounds = zone.bounds;
        this.boundsOffsetY = zone.boundsOffsetY;
        this.boundsRoot = Vector3.zero;
        this.itemId = itemId;
    }

    private InitializeClient(itemId: number): void {
        this.itemId = itemId;
        const item = Items.FromID(this.itemId);
        if (!item?.tool) return;
        Instantiate(item.tool.transform.FindChild("Item").gameObject, this.gameObject.transform);
        Instantiate(item.tool.transform.FindChild("Block").gameObject, this.gameObject.transform);

        this.gameObject.transform.GetDescendants().forEach((d) => {
            const meshFilters = d.gameObject.GetComponents<MeshFilter>();
            meshFilters.forEach((m) => {
                const collider = d.gameObject.AddComponent<MeshCollider>();
                collider.convex = true;
                collider.sharedMesh = m.mesh;
            });
        });
    }

    @Client()
    private StartClient(): void {
        const netId = this.gameObject.GetComponent<NetworkIdentity>()!.netId;
        this.itemId = PluginManager.Get().GetOrCreatePlugin(EventPlugin).onItemDropAdded.client.FireServer(netId);
        this.bin.Clean();

        this.InitializeClient(this.itemId);

        this.bin.Add(this.prompt.onActivated.Connect(() => {
            const netId = this.gameObject.GetComponent<NetworkIdentity>()?.netId;
            if (!netId) return;
            PluginManager.Get().GetOrCreatePlugin(EventPlugin).FirePickupDropItem(netId);
        }));
    }

    protected Start(): void {
        if ($CLIENT) this.StartClient();
    }

    @Server()
    public Pickup(player?: Player, force?: boolean): void {
        if (this.isPickedUp) return;
        if (!player) player = this.GetOwner();
        if (!player) return;
        const user = PluginManager.Get().GetOrCreatePlugin(PlayersPlugin).GetUser(player);
        if (!user) return;
        const zone = PluginManager.Get().GetOrCreatePlugin(SectorPlugin).GetPlayerLocation(player);
        if (!zone) return;

        if (player.userId !== this.ownerId) {
            if (zone[1] !== this.zone) return;
        }

        if (!force) {
            if (!player.character) return;
            const distance = this.gameObject.transform.position.Distance(player.character.movement.GetPosition());
            if (distance > 4) return;
        }

        if (this.isPickedUp) return;
        this.isPickedUp = true;
        this.onPickup.Fire();

        NetworkServer.Destroy(this.gameObject);
        user.inventory.Give(this.itemId, 1);
    }

    @Server()
    public ForcePickup(): void {
        this.Pickup(undefined, true);
        if (this.isPickedUp) return;
        this.isPickedUp = true;
        this.onPickup.Fire();
        NetworkServer.Destroy(this.gameObject);
    }

    public GetOwner(): Player | undefined {
        if (!this.ownerId) return;
        return Airship.Players.FindByUserId(this.ownerId);
    }

    @Server()
    public UpdateServer(): void {
        const offset = this.gameObject.transform.position.sub(this.boundsRoot);
        if (math.abs(offset.x) > this.bounds) return this.ForcePickup();
        if (offset.y > this.bounds + this.boundsOffsetY) return this.ForcePickup();
        if (offset.y < -(this.bounds - this.boundsOffsetY)) return this.ForcePickup();
        if (math.abs(offset.z) > this.bounds) return this.ForcePickup();
    }

    public Update(): void {
        if ($SERVER) this.UpdateServer();
    }

    protected OnDestroy(): void {
        this.bin.Clean();
    }
}