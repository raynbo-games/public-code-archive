import { Bin } from "@Easy/Core/Shared/Util/Bin";
import StatusBarGui from "./Shared/StatusBarGui";
import { Signal } from "@Easy/Core/Shared/Util/Signal";

@AirshipComponentMenu("Industrio/Gui/Block Gui")
export default class BlockGui extends AirshipBehaviour {
    public healthBar: StatusBarGui;

    private bin = new Bin();
    private maxHealth: number;

    private ttl: number = 2;

    public position: Vector3;
    public onDestroy = new Signal();

    public Initialize(position: Vector3, normal: Vector3, health: number, lastHealth: number, maxHealth: number): void {
        this.gameObject.transform.position = position.add(new Vector3(0.5, 0.5, 0.5)).add(normal.mul(0.75));
        this.position = position;
        this.ttl = 2;
        this.maxHealth = maxHealth;
        this.healthBar.Initialize(`${math.round(health)}/${math.round(this.maxHealth)}`, (lastHealth / this.maxHealth) * 100);
        this.healthBar.QueueUpdate(`${math.round(health)}/${math.round(this.maxHealth)}`, (health / this.maxHealth) * 100);
    }

    public UpdateHealth(health: number): void {
        this.ttl = 2;
        this.healthBar.QueueUpdate(`${math.round(health)}/${math.round(this.maxHealth)}`, (health / this.maxHealth) * 100);
        if (health <= 0) task.delay(0.2, () => Destroy(this.gameObject));
    }

    protected Update(dt: number): void {
        this.ttl -= dt;
        if (this.ttl > 0) return;
        Destroy(this.gameObject);
    }

    protected OnDestroy(): void {
        if (!$CLIENT) return;
        this.bin.Clean();
        this.onDestroy.Fire();
        this.onDestroy.Destroy();
    }
}