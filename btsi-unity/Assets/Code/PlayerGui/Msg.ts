import { NetworkSignal } from "@Easy/Core/Shared/Network/NetworkSignal";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { TweenEasingFunction } from "@Easy/Core/Shared/Tween/EasingFunctions";
import { LuauTween, Tween } from "@Easy/Core/Shared/Tween/Tween";
import { Bin } from "@Easy/Core/Shared/Util/Bin";

@AirshipComponentMenu("Survival Island/Behaviors/Player Gui/Message Gui")
export default class Msg extends AirshipBehaviour {
    public text: TMP_Text;
    private msg: string | undefined = undefined;
    private time = 0.5;
    private tween: LuauTween<Number> | undefined = undefined;
    @NonSerialized()
    public queue: string[] = [];

    private bin = new Bin();

    private static send = new NetworkSignal<[msg: string]>("Msg.send");
    private static localMsg: Msg;

    @Client()
    private UpdateText(num: number): void {
        if (!this.msg) return;
        this.text.text = this.msg.sub(0, num);
    }

    @Client()
    public Awake(): void {
        this.bin.Add(Msg.send.client.OnServerEvent((msg) => this.queue.push(msg)));
        Msg.localMsg = this;
    }

    @Client()
    public Update(): void {
        const uniqueQueue: string[] = [];
        this.queue.forEach((msg) => {
            if (uniqueQueue.includes(msg)) return;
            uniqueQueue.push(msg);
        });
        this.queue = uniqueQueue;
        if (this.tween) return;
        this.msg = this.queue.shift();
        if (!this.msg) return;
        this.tween = Tween.Number(TweenEasingFunction.Linear, this.time, (num) => {
            this.UpdateText(math.round(num));
        }, 0, this.msg.size());

        this.tween.OnCompleted.Once(() => {
            let c = 0;
            while (c < (this.queue.isEmpty() ? 40 : 10)) {
                task.wait(0.05);
                c++;
            }
            this.tween = undefined;
            this.msg = undefined;
            this.text.text = "";
        });
    }

    @Client()
    public static SendLocal(msg: string): void {
        this.localMsg.queue.push(msg);
    }

    @Server()
    public static Send(player: Player, msg: string): void {
        this.send.server.FireClient(player, msg);
    }

    @Server()
    public static SendAll(msg: string): void {
        this.send.server.FireAllClients(msg);
    }
}