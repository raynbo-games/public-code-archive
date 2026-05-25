@CreateAssetMenu("Industrio/Sound Asset Container")
export default class SoundAssetContainer extends AirshipScriptableObject {
    public audioClips: AudioClip[] = [];
    public audioMixer: AudioMixer;
    public masterMixerGroup: AudioMixerGroup;
    public musicMixerGroup: AudioMixerGroup;
    public entityMixerGroup: AudioMixerGroup;
    public interfaceMixerGroup: AudioMixerGroup;
    public interactionMixerGroup: AudioMixerGroup;
}