@AirshipComponentMenu("Industrio/Singletons/Zone Map")
export default class ZoneMap extends AirshipBehaviour {
    public voxelWorld: VoxelWorld;
    public displayVoxelWorld: VoxelWorld;
    public defaultIndustriaPlayerZoneSave: WorldSaveFile;
    public defaultIndustriaHubSave: WorldSaveFile;
}