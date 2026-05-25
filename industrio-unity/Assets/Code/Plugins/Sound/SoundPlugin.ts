import { SetTimeout } from "@Easy/Core/Shared/Util/Timer";
import { Airship } from "@Easy/Core/Shared/Airship";
import { NetworkSignal } from "@Easy/Core/Shared/Network/NetworkSignal";
import { Player } from "@Easy/Core/Shared/Player/Player";
import Plugin from "Code/PluginManager/Plugin";
import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import { PluginPriorities } from "../PluginPriorities";
import SoundAssetContainer from "./SoundAssetContainer";
import { ConditionalPluginMethod } from "Code/Utility/Decorators";
import { Game } from "@Easy/Core/Shared/Game";
import GameManager from "Code/GameManager/GameManager";

export enum SoundType {
    Music = "Music",
    Entity = "Entity",
    Interface = "Interface",
    Interaction = "Interaction",
    Master = "Master",
}

export default class SoundPlugin extends Plugin {
    public priority: number = PluginPriorities.Sound;
    public tick: number = 5;
    protected dependencies: Constructor<Plugin>[] = [];

    public sounds: SoundAssetContainer;

    private playAudioOnClient = new NetworkSignal<[name: string, soundType: SoundType, position?: Vector3, timeout?: number]>("SoundPlugin.playAudioOnClient");
    
    private static readonly _mixers = new Map<SoundType, AudioMixerGroup>();
    private static readonly _globalAudioParent: GameObject = GameObject.CreateAtPos(new Vector3(0, 0, 0), "GlobalAudioParent");

    public constructor() {
        super()
        this.sounds = GameManager.Get().sounds;
        if (!$CLIENT) return;
        SoundPlugin._mixers.set(SoundType.Master, this.sounds.masterMixerGroup);
        this.CreateSlider(SoundType.Master, 50);
        SoundPlugin._mixers.set(SoundType.Entity, this.sounds.entityMixerGroup);
        this.CreateSlider(SoundType.Entity, 100);
        SoundPlugin._mixers.set(SoundType.Music, this.sounds.musicMixerGroup);
        this.CreateSlider(SoundType.Music, 60);
        SoundPlugin._mixers.set(SoundType.Interaction, this.sounds.interactionMixerGroup);
        this.CreateSlider(SoundType.Interaction, 60);
        SoundPlugin._mixers.set(SoundType.Interface, this.sounds.interfaceMixerGroup);
        this.CreateSlider(SoundType.Interface, 100);
    }

    @ConditionalPluginMethod(Game.IsClient())
    protected InitializeClient(): void {
        this.playAudioOnClient.client.OnServerEvent((name, soundType, position, timeout) => this.PlayAudioClient(name, soundType, position, timeout));
    }

    @ConditionalPluginMethod(Game.IsClient())
    private CreateSlider(soundType: SoundType, defaultVolume: number = 80) {
        Airship.Settings.AddSlider(`${soundType} Volume`, defaultVolume, 0, 100, 1);
        Airship.Settings.ObserveSlider(`${soundType} Volume`, (number) => {
            this.sounds.audioMixer.SetFloat(`${soundType} Volume`, number - 80);
        });
        this.sounds.audioMixer.SetFloat(`${soundType} Volume`, Airship.Settings.GetSlider(`${soundType} Volume`) - 80);
    }

    @ConditionalPluginMethod(Game.IsServer())
    public PlayAudio(name: string, soundType: SoundType, position?: Vector3, timeout?: number, clients?: Player[]): number {
        const clip = this.sounds.audioClips.find(c => c.name === name);
        if (!clip) return 0;
        const length = timeout ? math.min(timeout, clip.length) : clip.length;
        const start = DateTime.now().TimestampMilliseconds;
        const conn = Airship.Players.onPlayerJoined.Connect((player) => {
            if (clients && clients.includes(player)) return;
            const runtime = (DateTime.now().TimestampMilliseconds - start) / 1000;
            this.playAudioOnClient.server.FireClient(player, name, soundType, position, length - runtime);
        });
        if (!clients) this.playAudioOnClient.server.FireAllClients(name, soundType, position, length);
        else this.playAudioOnClient.server.FireClients(clients, name, soundType, position, length);
        task.delay(length, () => conn());
        return length;
    }

    @ConditionalPluginMethod(Game.IsServer())
    public PlayAudioOnLoop(name: string, soundType: SoundType, position?: Vector3, duration?: number, clients?: Player[]): void {
        let time = duration ?? 0;
        const startAudio = () => {
            const length = this.PlayAudio(name, soundType, position, time, clients);
            time -= length;
            if (!duration || time > 0) task.delay(length, () => startAudio());
        }
        startAudio();
    }

    @ConditionalPluginMethod(Game.IsClient())
    public PlayAudioClient(name: string, soundType: SoundType, position?: Vector3, timeout?: number): number {
        const clip = this.sounds.audioClips.find(c => c.name === name);
        if (!clip) return 0;
        let parent: GameObject;
        if (!position) parent = SoundPlugin._globalAudioParent;
        else parent = GameObject.CreateAtPos(position);
        const source = parent.AddComponent<AudioSource>();
        source.resource = clip;
        source.outputAudioMixerGroup = SoundPlugin._mixers.get(soundType)!;
        if (position) {
            source.rolloffMode = AudioRolloffMode.Linear;
            source.spatialBlend = 1;
            source.maxDistance = 30;
        }
        source.Play();
        SetTimeout(timeout ?? clip.length, () => position ? Destroy(parent) : Destroy(source));
        return clip.length;
    }
}