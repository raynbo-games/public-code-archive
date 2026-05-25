import PlotManager from "./Plot/PlotManager";
import { Airship } from "@Easy/Core/Shared/Airship";
import SoundManager, { SoundType } from "../AirshipPackages/@RaynboGames/Core/Code/SoundManager";
import ResourceManager from "./Data/ResourceManager";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import { GameLayer } from "@Easy/Core/Shared/Util/Layer";

@AirshipComponentMenu("Survival Island/Behaviors/Lightning")
export default class Lightning extends AirshipBehaviour {
    @NonSerialized()
    public damageOnImpact: number = 15;
    @NonSerialized()
    public blockDamageRadius: number = 1;
    @NonSerialized()
    public playerDamageRadius: number = 1;
    @NonSerialized()
    public spawnHeight: number = 200;
    @NonSerialized()
    public lifetime: number = 0.4;
    private striking: boolean = true;
    private rng: Random = new Random();
    private created: number = DateTime.now().TimestampMilliseconds;
    private target: Vector3;

    public static lightning: Lightning[] = [];
    private static tickDelay: number = 0.1;
    private static t: number = 0;

    public Awake(): void {
        if ($CLIENT) return;
        const players = Airship.Players.GetPlayers().filter(p => p.character !== undefined);
        if (players.size() <= 0) {
            Destroy(this.gameObject);
            return;
        }
        const playerPos = this.rng.PickItem(players)[0].character!.transform.position;
        const origin = new Vector3(
            this.rng.Int(
                playerPos.x - 6,
                playerPos.x + 6
            ),
            this.spawnHeight,
            this.rng.Int(
                playerPos.z - 6,
                playerPos.z + 6
            ),
        )
        const res = Physics.Raycast(origin, Vector3.down, this.spawnHeight + 50);
        if (!res[0]) {
            Destroy(this.gameObject);
            return;
        }

        this.target = res[1];

        const pos = new Vector3(
            origin.x,
            (this.spawnHeight / 2) + res[1].y,
            origin.z,
        )

        this.gameObject.transform.position = pos;
        this.gameObject.transform.localScale = new Vector3(1, this.spawnHeight, 1);
        Lightning.lightning.push(this);
        SoundManager.Get().PlayAudio("Strike", SoundType.Entity, this.target, undefined);
    }
    
    @Server()
    public TickSingle(): void {
        if (!this.striking) return;
        WaitFrame();
        const blocks = Physics.OverlapSphere(this.target, this.blockDamageRadius, LayerMask.InvertMask(GameLayer.GAMELAYER_1));
        const plots = blocks.mapFiltered((collider) => {
            const id = collider.gameObject.GetComponent<NetworkIdentity>()?.netId ?? collider.gameObject.GetComponentInParent<NetworkIdentity>()?.netId;
            if (!id) return;
            const plot = PlotManager.Get().GetPlotFromBlockId(id);
            if (!plot) return;
            return { plot: plot, id: id};
        });
        if (!plots.isEmpty()) this.striking = false;
        plots.forEach(plot => plot.plot.DamageBlock(plot.id, this.damageOnImpact));

        Airship.Players.GetPlayers().forEach((player) => {
            const char = player.character;
            if (!char) return;
            if (char.movement.GetPosition().Distance(this.target) > this.playerDamageRadius) return;
            char.InflictDamage(this.damageOnImpact);
            SoundManager.Get().PlayAudio("Hurt", SoundType.Entity, char.movement.GetPosition());
            this.striking = false;
        });

        if (!this.striking || this.lifetime * 1000 + this.created < DateTime.now().TimestampMilliseconds) {
            Lightning.lightning.remove(Lightning.lightning.indexOf(this));
            if (!this.striking) task.delay(3, () => Destroy(this.gameObject));
            else Destroy(this.gameObject);
        } 
    }

    @Server()
    public static Spawn(): void {
        const lightning = Object.Instantiate(ResourceManager.Get().lightningPrefab);
        NetworkServer.Spawn(lightning);
    }

    @Server()
    public static Stop(): void {
        this.lightning.forEach((m) => Destroy(m.gameObject));
        this.lightning.clear();
    }

    @Server()
    public static Tick(dt: number): void {
        this.t += dt;
        if (this.t < this.tickDelay) return;
        this.t = 0;
        this.lightning.forEach((m) => m.TickSingle());
    }
}