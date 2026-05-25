import PlotManager from "./Plot/PlotManager";
import { Airship } from "@Easy/Core/Shared/Airship";
import SoundManager, { SoundType } from "../AirshipPackages/@RaynboGames/Core/Code/SoundManager";
import ResourceManager from "./Data/ResourceManager";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import { GameLayer } from "@Easy/Core/Shared/Util/Layer";

@AirshipComponentMenu("Survival Island/Behaviors/Rubble")
export default class Rubble extends AirshipBehaviour {
    public damageOnImpact: number = 100;
    public blockDamageRadius: number = 2;
    public playerDamageRadius: number = 3;
    public lifetime: number = 15;

    private falling: boolean = true;
    private rng: Random = new Random();
    private created: number = DateTime.now().TimestampMilliseconds;
    public static root = new Vector3(0, 41.96, 0);

    public static objs: Rubble[] = [];
    private static tickDelay: number = 0.1;
    private static t: number = 0;

    public Awake(): void {
        if ($CLIENT) return;
        Rubble.objs.push(this);
        this.gameObject.transform.position = Rubble.root.add(new Vector3(this.rng.Number(-2, 2), this.rng.Number(0, 5), this.rng.Number(-2, 2)));
        const rig = this.gameObject.GetComponent<Rigidbody>();
        const rotation = Quaternion.Euler(0, this.rng.Number(0, 360), 0);
        const direction = new Vector3(this.rng.Number(80, 200), this.rng.Number(80, 200), 0);
        rig?.AddForce(rotation.mul(direction));
        rig?.AddTorque(new Vector3(this.rng.Number(-90, 90), this.rng.Number(-90, 90), this.rng.Number(-90, 90)));
    }
    
    @Server()
    public TickSingle(): void {
        if (!this.falling) return;
        WaitFrame();
        const blocks = Physics.OverlapBox(this.gameObject.transform.position, new Vector3(this.blockDamageRadius, this.blockDamageRadius, this.blockDamageRadius), this.gameObject.transform.rotation, LayerMask.InvertMask(GameLayer.GAMELAYER_1));

        const plots = blocks.mapFiltered((collider) => {
            const id = collider.gameObject.GetComponent<NetworkIdentity>()?.netId ?? collider.gameObject.GetComponentInParent<NetworkIdentity>()?.netId;
            if (!id) return;
            const plot = PlotManager.Get().GetPlotFromBlockId(id);
            if (!plot) return;
            return { plot: plot, id: id};
        });
        if (!plots.isEmpty()) this.falling = false;
        plots.forEach(plot => plot.plot.DamageBlock(plot.id, this.damageOnImpact));

        Airship.Players.GetPlayers().forEach((player) => {
            const char = player.character;
            if (!char) return;
            if (char.movement.GetPosition().Distance(this.gameObject.transform.position) > this.playerDamageRadius) return;
            char.InflictDamage(this.damageOnImpact);
            SoundManager.Get().PlayAudio("Hurt", SoundType.Entity, char.movement.GetPosition());
            this.falling = false
        });

        if (!this.falling || this.lifetime * 1000 + this.created < DateTime.now().TimestampMilliseconds) {
            Rubble.objs.remove(Rubble.objs.indexOf(this));
            if (!this.falling) task.delay(3, () => Destroy(this.gameObject));
            else Destroy(this.gameObject);
        }
        const rig = this.gameObject.GetComponent<Rigidbody>();
        rig?.AddForce(new Vector3(0, -10, 0));
    }

    @Server()
    public static Spawn(): void {
        const meteor = Object.Instantiate(ResourceManager.Get().rubblePrefab);
        NetworkServer.Spawn(meteor);
    }

    @Server()
    public static Stop(): void {
        this.objs.forEach((m) => Destroy(m.gameObject));
        this.objs.clear();
    }

    @Server()
    public static Tick(dt: number): void {
        this.t += dt;
        if (this.t < this.tickDelay) return;
        this.t = 0;
        this.objs.forEach((m) => m.TickSingle());
    }
}