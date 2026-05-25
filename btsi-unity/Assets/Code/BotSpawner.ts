import { Player } from "@Easy/Core/Shared/Player/Player";
import { Airship } from "@Easy/Core/Shared/Airship";
import Character from "@Easy/Core/Shared/Character/Character";
import RoundManager from "./GameManager/RoundManager";
import GameManager from "./GameManager/GameManager";
import { Bot } from "./Data/BotList";
import { WeaponItem } from "./Data/WeaponItems";
import PlayerManager from "./PlayerManager/PlayerManager";
import { PlayerLevels } from "./Data/PlayerLevels";
import ResourceManager from "./Data/ResourceManager";
import CustomNametag from "../AirshipPackages/@RaynboGames/Core/Code/CustomNametag";
import PlotManager from "./Plot/PlotManager";
import SoundManager, { SoundType } from "../AirshipPackages/@RaynboGames/Core/Code/SoundManager";
import AnimationManager from "@RaynboGames/Core/Code/AnimationManager";
import { GameLayer } from "@Easy/Core/Shared/Util/Layer";
import PlayerActions from "./PlayerActionManager/PlayerActions";

export type BotData = {
    char: Character,
    data: Bot,
    lastAttack: number;
    attackChargeStart: number | undefined;
    blockAttackChargeStart: number | undefined;
    stunEnd: number | undefined;
    lastPos: Vector3;
    lastPosTick: number;
    stuckTicks: number;
}

@AirshipComponentMenu("Survival Island/Behaviors/Bot Spawner")
export default class BotSpawner extends AirshipBehaviour {
    public static spawners: BotSpawner[] = [];
    public static bots: BotData[] = [];

    public static Reset(): void {
        this.bots.forEach((bot) => {
            Destroy(bot.char.gameObject);
        });
        this.bots.clear();
    }
    public static rng = new Random();

    protected Awake(): void {
        if ($CLIENT) return;
        GameManager.Get().WaitForLoaded();
        BotSpawner.spawners.push(this);
    }

    @Server()
    public static Tick(): void {
        BotSpawner.bots.forEach((bot) => {
            if (bot.stunEnd) {
                if (bot.stunEnd <= DateTime.now().TimestampMilliseconds) {
                    bot.stunEnd = undefined;
                    bot.attackChargeStart = undefined;
                } else return;
            }
            let target: Player = undefined!;
            let targetDistance: number = bot.data.range;
            Airship.Players.GetPlayers().forEach((player) => {
                const char = player.character;
                if (!char) return;
                const distance = char.movement.GetPosition().Distance(bot.char.movement.GetPosition());
                if (distance < targetDistance) {
                    target = player;
                    targetDistance = distance;
                }
            });
            if (!target) {
                bot.attackChargeStart = undefined;
                bot.char.movement.SetMoveInput(new Vector3(0, 0, 0), false, bot.data.runs, false);
            } else {
                if(this.DealDamageToBlocks(bot)) return;
                if (targetDistance > bot.data.attackRange) {
                    bot.attackChargeStart = undefined;
                } else if (!bot.attackChargeStart) {
                    bot.attackChargeStart = DateTime.now().TimestampMilliseconds;
                } else {
                    if (bot.data.attackChargeTime * 1000 + bot.attackChargeStart < DateTime.now().TimestampMilliseconds) {
                        if (bot.lastAttack + bot.data.attackCooldown * 1000 < DateTime.now().TimestampMilliseconds && target.character) {
                            target.character.InflictDamage(bot.data.damagePerHit);
                            bot.data.onHitPlayer?.(bot, target.character);
                            SoundManager.Get().PlayAudio("Hurt", SoundType.Entity, target.character.movement.GetPosition());
                            AnimationManager.Get().PlayCharacterAnimation(bot.char.id, "BotAttack", CharacterAnimationLayer.OVERRIDE_4);
                            bot.lastAttack = DateTime.now().TimestampMilliseconds;
                            bot.attackChargeStart = DateTime.now().TimestampMilliseconds;
                        }
                    }
                }
                if (targetDistance > bot.data.attackRange / 2) {
                    const targetChar = target.character;
                    if (targetChar) {
                        const dir = targetChar.movement.GetPosition().mul(new Vector3(1, 0, 1)).sub(bot.char.movement.GetPosition().mul(new Vector3(1, 0, 1)));
                        const distance = targetChar.movement.GetPosition().mul(new Vector3(1, 0, 1)).Distance(bot.char.movement.GetPosition().mul(new Vector3(1, 0, 1)));
                        const input = new Vector3(dir.normalized.x, 0, dir.normalized.z);
                        if (distance <= 1) {
                            bot.char.movement.SetMoveInput(new Vector3(0, 0, 0), false, bot.data.runs, false);
                        } else {
                            bot.char.movement.SetMoveInput(input, false, bot.data.runs, false);
                            bot.char.movement.SetLookVectorToMoveDir();
                            if (DateTime.now().TimestampMilliseconds - bot.lastPosTick > 200) {
                                const pos = bot.char.movement.GetPosition();
                                if (pos.mul(new Vector3(1, 0, 1)).Distance(bot.lastPos.mul(new Vector3(1, 0, 1))) < 0.4) {
                                    bot.stuckTicks += 1;
                                    bot.char.movement.AddImpulse(new Vector3(0, 10 * bot.stuckTicks, 0));
                                } else {
                                    bot.stuckTicks = 0;
                                }
                                bot.lastPos = pos;
                                bot.lastPosTick = DateTime.now().TimestampMilliseconds;
                            }
                        }
                    }
                } else {
                    bot.char.movement.SetMoveInput(new Vector3(0, 0, 0), false, bot.data.runs, false);
                }
            }
        });
    }

    @Server()
    public Spawn(bot: Bot): void {
        const char = Airship.Characters.SpawnNonPlayerCharacter(this.gameObject.transform.position.add(
            new Vector3(BotSpawner.rng.Int(-2, 2), 0, BotSpawner.rng.Int(-2, 2))
        ), {
            customCharacterTemplate: ResourceManager.Get().botPrefabs.get(bot.name),
        });
        char.SetMaxHealth(bot.health);
        char.SetHealth(char.GetMaxHealth());
        char.SetDisplayName(bot.name);
        CustomNametag.update.server.FireAllClients(char.id, bot.health);
        BotSpawner.bots.push({
            char: char,
            data: bot,
            lastAttack: DateTime.now().TimestampMilliseconds,
            attackChargeStart: undefined,
            blockAttackChargeStart: undefined,
            stunEnd: undefined,
            lastPos: char.movement.GetPosition(),
            lastPosTick: DateTime.now().TimestampMilliseconds,
            stuckTicks: 0,
        });
    }

    @Server()
    public static HitBot(player: Player, char: Character, weaponItem: WeaponItem): boolean {
        const bot = BotSpawner.bots.find(bot => bot.char === char);
        if (!bot) return false;
        PlayerActions.GetPlayer(player).Fire("HitBot");
        let damage = this.rng.Int(0, 100) < weaponItem.criticalChance ? weaponItem.criticalDamage : weaponItem.damage;
        const levelData = PlayerLevels[PlayerManager.Get().GetPlayerDataValue(player.userId, "level")];
        damage *= levelData.damageMultiplier;
        bot.char.InflictDamage(damage);
        CustomNametag.update.server.FireAllClients(char.id, bot.char.GetHealth());
        bot.stunEnd = DateTime.now().TimestampMilliseconds + weaponItem.stunTime * 1000;
        bot.char.movement.SetMoveInput(new Vector3(0, 0, 0), false, bot.data.runs, false);
        if (bot.char.IsDead()) {
            PlayerActions.GetPlayer(player).Fire("KillBot");
            this.bots.remove(this.bots.indexOf(bot));
            AnimationManager.Get().PlayCharacterAnimation(bot.char.id, "BotDie", CharacterAnimationLayer.OVERRIDE_4);
            PlayerManager.Get().UpdatePlayerDataValue(player.userId, "xp", (value) => value + bot.data.xpOnKill);
            PlayerManager.Get().UpdatePlayerDataValue(player.userId, "resources", (value) => value + math.ceil(bot.data.resourcesOnKill * levelData.resourceMultiplier));
            RoundManager.Get().GetPlayerRoundStats(player)?.OnPlayerKill();
            task.delay(0.75, () => Destroy(bot.char.gameObject));
        } else {
            AnimationManager.Get().PlayCharacterAnimation(bot.char.id, "BotDamaged", CharacterAnimationLayer.OVERRIDE_4);
            task.delay(0.25, () => AnimationManager.Get().PlayCharacterAnimation(bot.char.id, "BotStun", CharacterAnimationLayer.OVERRIDE_4));
        }
        return true;
    }

    @Server()
    public static DamageBot(char: Character, damage: number): boolean {
        const bot = BotSpawner.bots.find(bot => bot.char === char);
        if (!bot) return false;
        bot.char.InflictDamage(damage);
        CustomNametag.update.server.FireAllClients(char.id, bot.char.GetHealth());
        bot.stunEnd = DateTime.now().TimestampMilliseconds + 0.2 * 1000;
        bot.char.movement.SetMoveInput(new Vector3(0, 0, 0), false, bot.data.runs, false);
        if (bot.char.IsDead()) {
            this.bots.remove(this.bots.indexOf(bot));
            AnimationManager.Get().PlayCharacterAnimation(bot.char.id, "BotDie", CharacterAnimationLayer.OVERRIDE_4);
            task.delay(0.75, () => Destroy(bot.char.gameObject));
        } else {
            AnimationManager.Get().PlayCharacterAnimation(bot.char.id, "BotDamaged", CharacterAnimationLayer.OVERRIDE_4);
            task.delay(0.25, () => AnimationManager.Get().PlayCharacterAnimation(bot.char.id, "BotStun", CharacterAnimationLayer.OVERRIDE_4));
        }
        return true;
    }

    @Server()
    private static DealDamageToBlocks(data: BotData): boolean {
        const halfSize = new Vector3(data.char.transform.lossyScale.x / 2, data.char.transform.lossyScale.y / 2, data.data.attackRange / 2);
        const posOffset = data.data.attackRange / 2;
        const lookDir = data.char.movement.GetLookVector();
        const pos = data.char.movement.GetPosition().add(new Vector3(lookDir.x, 0, lookDir.z).normalized.mul(posOffset));

        const hits = Physics.OverlapBox(pos, halfSize, data.char.transform.rotation, LayerMask.InvertMask(GameLayer.GAMELAYER_1));
        if (hits.isEmpty()) {
            data.blockAttackChargeStart = undefined;
            return false;
        }
        const plots = hits.mapFiltered((collider) => {
            const id = collider.gameObject.GetComponent<NetworkIdentity>()?.netId ?? collider.gameObject.GetComponentInParent<NetworkIdentity>()?.netId;
            if (!id) return;
            const plot = PlotManager.Get().GetPlotFromBlockId(id);
            if (!plot) return;
            return { plot: plot, id: id};
        });
        if (plots.isEmpty()) {
            data.blockAttackChargeStart = undefined;
            return false;
        } else {
            if (!data.blockAttackChargeStart) data.blockAttackChargeStart = DateTime.now().TimestampMilliseconds;
        }
        if (data.lastAttack + data.data.attackCooldown * 1000 > DateTime.now().TimestampMilliseconds) return true;
        if (data.data.attackChargeTime * 1000 + data.blockAttackChargeStart > DateTime.now().TimestampMilliseconds) return true;
        plots[0].plot.DamageBlock(plots[0].id, data.data.damagePerHit, data);
        AnimationManager.Get().PlayCharacterAnimation(data.char.id, "BotAttack", CharacterAnimationLayer.OVERRIDE_4);
        data.lastAttack = DateTime.now().TimestampMilliseconds;
        data.blockAttackChargeStart = undefined;
        return true;
    }

    @Server()
    public static InitializeNewPlayer(player: Player): void {
        this.bots.forEach((bot) => {
            CustomNametag.update.server.FireClient(player, bot.char.id, bot.char.GetHealth());
        });
    }
}