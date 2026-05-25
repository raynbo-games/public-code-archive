import { Airship } from "@Easy/Core/Shared/Airship";

@AirshipComponentMenu("Survival Island/Behaviors/Kill Block")
export default class KillBlock extends AirshipBehaviour {
	protected OnTriggerEnter(collider: Collider): void {
        if ($CLIENT) return;
        const char = Airship.Characters.FindByCollider(collider);
        if (!char) return;
        char.InflictDamage(1000);
    }
}