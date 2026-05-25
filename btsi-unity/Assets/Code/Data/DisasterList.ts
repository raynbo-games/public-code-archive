import BotSpawner from "Code/BotSpawner"
import { Bots } from "./BotList";
import { Airship } from "@Easy/Core/Shared/Airship";
import Meteor from "Code/Meteor";
import { Game } from "@Easy/Core/Shared/Game";
import Lightning from "Code/Lightning";
import Rubble from "Code/Rubble";

export type Disaster = {
    name: string,
    gemRewards: number,
    xpRewards: number,
    defaultData: unknown,
    length: number,
    start: (data: unknown) => void,
    tick: (dt: number, data: unknown) => void,
    stop: (data: unknown) => void,
}

type ZombieInvasionDefaultData = {
    count: number,
    lastTick: number,
    spawnDelayPerSpawner: number,
    maxSpawnsPerPlayer: number,
    maxBots: number,
    bots: string[],
    botWeights: readonly number[],
}

type MeteorStormDefaultData = {
    count: number,
    nextTick: number,
    maxActiveRocks: number,
    maxRocks: number,
    minSpawnDelay: number,
    maxSpawnDelay: number,
}
type LightningStormDefaultData = {
    count: number,
    nextTick: number,
    maxActiveLightning: number,
    maxLightning: number,
    minSpawnDelay: number,
    maxSpawnDelay: number,
}

export const DisasterList: Disaster[] = [
    {
        name: "Zombie Invasion",
        gemRewards: 40,
        xpRewards: 60,
        length: 4,
        defaultData: {
            count: 0,
            lastTick: 0,
            spawnDelayPerSpawner: 50,
            maxSpawnsPerPlayer: 30,
            maxBots: 20,
            bots: ["Zombie", "Fast Zombie", "Big Boi Zombie"],
            botWeights: table.freeze([5, 2, 1]),
        },
        start: (data: unknown) => {

        },
        tick: (dt: number, data: unknown) => {
            if ($CLIENT) return;
            const d = data as ZombieInvasionDefaultData;
            if (d.maxBots <= BotSpawner.bots.size()) return;
            const players = Airship.Players.GetPlayers().filter(p => p.character !== undefined);
            if (players.size() <= 0) return;
            if (d.count >= d.maxSpawnsPerPlayer *players.size()) return;
            if (d.lastTick + (d.spawnDelayPerSpawner / BotSpawner.spawners.size() * 1000) > DateTime.now().TimestampMilliseconds) return;
            const bot = Bots.find(b => b.name === BotSpawner.rng.PickItemWeighted(d.bots, d.botWeights)[0]);
            if (!bot) return;
            
            const player = BotSpawner.rng.PickItem(players)[0];
            const spawner = BotSpawner.spawners.sort((s1, s2) => s1.gameObject.transform.position.Distance(player.character!.transform.position) < s2.gameObject.transform.position.Distance(player.character!.transform.position))[0];
            spawner.Spawn(bot);
            d.lastTick = DateTime.now().TimestampMilliseconds;
            d.count += 1;
        },
        stop: (data: unknown) => {

        },
    },
    {
        name: "Developer Zombies",
        gemRewards: 60,
        xpRewards: 80,
        length: 3,
        defaultData: {
            count: 0,
            lastTick: 0,
            spawnDelayPerSpawner: 50,
            maxSpawnsPerPlayer: 30,
            maxBots: 20,
            bots: ["Zombie Iris", "Zombie v3ect0r", "Zombie Spear"],
            botWeights: table.freeze([1, 1, 1]),
        },
        start: (data: unknown) => {

        },
        tick: (dt: number, data: unknown) => {
            if ($CLIENT) return;
            const d = data as ZombieInvasionDefaultData;
            if (d.maxBots <= BotSpawner.bots.size()) return;
            const players = Airship.Players.GetPlayers().filter(p => p.character !== undefined);
            if (players.size() <= 0) return;
            if (d.count >= d.maxSpawnsPerPlayer *players.size()) return;
            if (d.lastTick + (d.spawnDelayPerSpawner / BotSpawner.spawners.size() * 1000) > DateTime.now().TimestampMilliseconds) return;
            const bot = Bots.find(b => b.name === BotSpawner.rng.PickItemWeighted(d.bots, d.botWeights)[0]);
            if (!bot) return;
            
            const player = BotSpawner.rng.PickItem(players)[0];
            const spawner = BotSpawner.spawners.sort((s1, s2) => s1.gameObject.transform.position.Distance(player.character!.transform.position) < s2.gameObject.transform.position.Distance(player.character!.transform.position))[0];
            spawner.Spawn(bot);
            d.lastTick = DateTime.now().TimestampMilliseconds;
            d.count += 1;
        },
        stop: (data: unknown) => {

        },
    },
    {
        name: "Meteor Storm",
        gemRewards: 20,
        xpRewards: 40,
        length: 1,
        defaultData: {
            count: 0,
            nextTick: 0,
            minSpawnDelay: 1,
            maxSpawnDelay: 3,
            maxActiveRocks: 20,
            maxRocks: 10000,
        },
        start: (data: unknown) => {

        },
        tick: (dt: number, data: unknown) => {
            if ($CLIENT) return;
            Meteor.Tick(dt);
            const d = data as MeteorStormDefaultData;
            if (d.maxActiveRocks <= Meteor.meteors.size()) return;
            if (d.count >= d.maxRocks) return;
            if (d.nextTick > DateTime.now().TimestampMilliseconds) return;
            d.count++;
            Meteor.Spawn();
            d.nextTick = DateTime.now().TimestampMilliseconds + new Random().Int(d.minSpawnDelay, d.maxSpawnDelay) * 1000;
        },
        stop: (data: unknown) => {
            if ($SERVER) Meteor.Stop();
        },
    },
    {
        name: "Volcanic Activity",
        gemRewards: 20,
        xpRewards: 40,
        length: 1,
        defaultData: {
            count: 0,
            nextTick: 0,
            minSpawnDelay: 0.25,
            maxSpawnDelay: 1,
            maxActiveRocks: 30,
            maxRocks: 10000,
        },
        start: (data: unknown) => {

        },
        tick: (dt: number, data: unknown) => {
            if ($CLIENT) return;
            Rubble.Tick(dt);
            const d = data as MeteorStormDefaultData;
            if (d.maxActiveRocks <= Rubble.objs.size()) return;
            if (d.count >= d.maxRocks) return;
            if (d.nextTick > DateTime.now().TimestampMilliseconds) return;
            d.count++;
            Rubble.Spawn();
            d.nextTick = DateTime.now().TimestampMilliseconds + new Random().Int(d.minSpawnDelay, d.maxSpawnDelay) * 1000;
        },
        stop: (data: unknown) => {
            if ($SERVER) Rubble.Stop();
        },
    },
    {
        name: "Lightning Storm",
        gemRewards: 20,
        xpRewards: 40,
        length: 1,
        defaultData: {
            count: 0,
            nextTick: 0,
            minSpawnDelay: 1,
            maxSpawnDelay: 3,
            maxActiveLightning: 30,
            maxLightning: 10000,
        },
        start: (data: unknown) => {

        },
        tick: (dt: number, data: unknown) => {
            if ($CLIENT) return;
            Lightning.Tick(dt);
            const d = data as LightningStormDefaultData;
            if (d.maxActiveLightning <= Lightning.lightning.size()) return;
            if (d.count >= d.maxLightning) return;
            if (d.nextTick > DateTime.now().TimestampMilliseconds) return;
            d.count++;
            Lightning.Spawn();
            d.nextTick = DateTime.now().TimestampMilliseconds + new Random().Int(d.minSpawnDelay, d.maxSpawnDelay) * 1000;
        },
        stop: (data: unknown) => {
            if ($SERVER) Lightning.Stop();
        },
    }
]

export const DisasterWeights = table.freeze([2, 2, 2, 2, 2]);