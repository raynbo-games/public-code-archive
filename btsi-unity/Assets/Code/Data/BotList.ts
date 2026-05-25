import Character from "@Easy/Core/Shared/Character/Character";
import { BotData } from "Code/BotSpawner";
import Msg from "Code/PlayerGui/Msg";

export const Bots: Bot[] = [
    {
        name: "Zombie",
        prefabPath: "Assets/Resources/NPCs/Zombie.prefab",
        health: 30,
        resourcesOnKill: 40,
        xpOnKill: 5,
        damagePerHit: 5,
        runs: false,
        range: 50,
        attackCooldown: 3,
        attackChargeTime: 0.25,
        attackRange: 1,
    },
    {
        name: "Fast Zombie",
        prefabPath: "Assets/Resources/NPCs/Fast Zombie.prefab",
        health: 40,
        resourcesOnKill: 60,
        xpOnKill: 10,
        damagePerHit: 5,
        runs: true,
        range: 70,
        attackCooldown: 2,
        attackChargeTime: 0.2,
        attackRange: 1,
    },
    {
        name: "Big Boi Zombie",
        prefabPath: "Assets/Resources/NPCs/Big Boi Zombie.prefab",
        health: 100,
        resourcesOnKill: 200,
        xpOnKill: 30,
        damagePerHit: 50,
        runs: false,
        range: 50,
        attackCooldown: 4,
        attackChargeTime: 1,
        attackRange: 6,
        onHitPlayer: (bot, char) => {
            char.movement.AddImpulse(bot.char.movement.GetLookVector().mul(new Vector3(1, 0, 1)).mul(15).add(new Vector3(0, 10, 0)));
        }
    },
    {
        name: "Zombie Iris",
        prefabPath: "Assets/Resources/NPCs/ZombieIris.prefab",
        health: 50,
        resourcesOnKill: 80,
        xpOnKill: 10,
        damagePerHit: 5,
        runs: true,
        range: 80,
        attackCooldown: 4,
        attackChargeTime: 1,
        attackRange: 1,
        onHitPlayer: (bot, char) => {
            if ($SERVER && char.player) Msg.Send(char.player, new Random().PickItem([
                "Iris: I like cows",
                "Iris: Unicorns and rainbows",
                "Iris: I don't touch grass",
                "Iris: Meow",
                "Iris: Rawrrrr",
                "Iris: UwU",
                "Iris: *bites*",
                "Iris: Whats sleep?"
            ])[0]);
        }
    },
    {
        name: "Zombie Spear",
        prefabPath: "Assets/Resources/NPCs/ZombieSpear.prefab",
        health: 50,
        resourcesOnKill: 80,
        xpOnKill: 10,
        damagePerHit: 5,
        runs: true,
        range: 80,
        attackCooldown: 4,
        attackChargeTime: 1,
        attackRange: 1,
        onHitPlayer: (bot, char) => {
            if ($SERVER && char.player) Msg.Send(char.player, new Random().PickItem([
                `Spear: I’m taking a break from South Park`,
                `Spear: I am neither a Goku nor Vegeta. I’m the one who will defeat you`,
                `Spear: 999 fuck man rip juice wrld 999 rip juice wrld`,
                `Spear: Im the conductor of the poop train`,
                `Spear: 2019 kawhi leonard buzzer beater shot`,
                `Spear: FroggyFresh 2012`,
                `Spear: Rick n Morty, Rick n Morty, Rick n Morty, Rick Rick Rick Rick Rick Rick Rick`,
                `Spear: Special beam Cannon`,
                `Spear: New York Knick Jeremy Lin for 2 weeks in 2011`,
                `Spear: Here come the contractions`,
                `Spear: I love fat girls`,
            ])[0]);
        }
    },
    {
        name: "Zombie v3ect0r",
        prefabPath: "Assets/Resources/NPCs/ZombieV3ect0r.prefab",
        health: 50,
        resourcesOnKill: 80,
        xpOnKill: 10,
        damagePerHit: 5,
        runs: true,
        range: 80,
        attackCooldown: 4,
        attackChargeTime: 1,
        attackRange: 1,
        onHitPlayer: (bot, char) => {
            if ($SERVER && char.player) Msg.Send(char.player, new Random().PickItem([
                `v3ect0r: I like coding!`,
                `v3ect0r: I break games...`,
                `v3ect0r: I like minecraft!`,
                `v3ect0r: Hi!`,
                `v3ect0r: Corrupts your save data`,
                `v3ect0r: Turns on speedhack`,
            ])[0]);
        }
    }
]

export type Bot = {
    name: string;
    prefabPath: string;
    health: number;
    resourcesOnKill: number;
    xpOnKill: number;
    damagePerHit: number;
    runs: boolean;
    range: number;
    attackCooldown: number;
    attackChargeTime: number;
    attackRange: number,
    onHitPlayer?: (bot: BotData, character: Character) => void,
}