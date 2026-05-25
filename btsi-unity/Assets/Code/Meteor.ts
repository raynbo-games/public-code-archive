import PlotManager from "./Plot/PlotManager";
import { Airship } from "@Easy/Core/Shared/Airship";
import SoundManager, { SoundType } from "../AirshipPackages/@RaynboGames/Core/Code/SoundManager";
import ResourceManager from "./Data/ResourceManager";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import { GameLayer } from "@Easy/Core/Shared/Util/Layer";

@AirshipComponentMenu("Survival Island/Behaviors/Meteor")
export default class Meteor extends AirshipBehaviour {
    public damageOnImpact: number = 100;
    public blockDamageRadius: number = 1;
    public playerDamageRadius: number = 4;
    public spawnHeight: number = 200;
    public lifetime: number = 15;

    private falling: boolean = true;
    private rng: Random = new Random();
    private created: number = DateTime.now().TimestampMilliseconds;

    public static meteors: Meteor[] = [];
    private static tickDelay: number = 1;
    private static t: number = 0;

    public Awake(): void {
        if ($CLIENT) return;
        const players = Airship.Players.GetPlayers().filter(p => p.character !== undefined);
        if (players.size() <= 0) {
            Destroy(this.gameObject);
            return;
        }
        const playerPos = this.rng.PickItem(players)[0].character!.transform.position;
        Meteor.meteors.push(this);
        const pos = new Vector3(
            this.rng.Int(
                playerPos.x - 20,
                playerPos.x + 20
            ),
            this.spawnHeight,
            this.rng.Int(
                playerPos.z - 20,
                playerPos.z + 20
            ),
        )
        this.gameObject.transform.position = pos;
    }
    
    @Server()
    public TickSingle(): void {
        if (!this.falling) return;
        WaitFrame();
        const blocks = Physics.OverlapSphere(this.gameObject.transform.position, this.blockDamageRadius, LayerMask.InvertMask(GameLayer.GAMELAYER_1));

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
            Meteor.meteors.remove(Meteor.meteors.indexOf(this));
            if (!this.falling) task.delay(3, () => Destroy(this.gameObject));
            else Destroy(this.gameObject);
        } 
    }

    @Server()
    public static Spawn(): void {
        const meteor = Object.Instantiate(ResourceManager.Get().meteorPrefab);
        NetworkServer.Spawn(meteor);
    }

    @Server()
    public static Stop(): void {
        this.meteors.forEach((m) => Destroy(m.gameObject));
        this.meteors.clear();
    }

    @Server()
    public static Tick(dt: number): void {
        this.t += dt;
        if (this.t < this.tickDelay) return;
        this.t = 0;
        this.meteors.forEach((m) => m.TickSingle());
    }
}