import { Player } from "@Easy/Core/Shared/Player/Player";
import PlotData from "./PlotData";
import { PlotLevels } from "../Data/PlotLevels";
import PlayerManager from "Code/PlayerManager/PlayerManager";
import { PlayerLevels } from "Code/Data/PlayerLevels";
import ResourceManager from "Code/Data/ResourceManager";
import { Block, BlockData, BlockList, OnBlockDamaged } from "Code/Data/BlockList";
import LoadVector3 from "@RaynboGames/Core/Code/LoadVector3";
import SoundManager, { SoundType } from "@RaynboGames/Core/Code/SoundManager";
import { BotData } from "Code/BotSpawner";
import CustomNametag from "@RaynboGames/Core/Code/CustomNametag";
import PlayerActionManager from "Code/PlayerActionManager/PlayerActionManager";
import { MathUtil } from "@Easy/Core/Shared/Util/MathUtil";
import IsWithinBounds from "@RaynboGames/Core/Code/IsWithinBounds";
import PlotManager from "./PlotManager";
import PlayerActions from "Code/PlayerActionManager/PlayerActions";
import Msg from "Code/PlayerGui/Msg";
import GameManager from "Code/GameManager/GameManager";
import ObjectUtils from "@Easy/Core/Shared/Util/ObjectUtils";

@AirshipComponentMenu("Survival Island/Behaviors/Plot")
export default class Plot extends AirshipBehaviour {
    public owner: Player | undefined = undefined;
    public blocks: GameObject[] = [];
    public data: PlotData | undefined = undefined;
    public trapCooldown: Vector3[] = [];
    public occupancy: Vector3[];
    public static ghost: GameObject | undefined = undefined;
    public static disconnectGhostUpdate?: () => void;

    public Initialize(): void {
        if ($SERVER) this.InitializeServer();
    }

    @Server()
    private InitializeServer(): void {
        this.LoadPlot();
    }

    @Server()
    public SpawnOwner(): void {
        if (!this.owner || !this.data) return;
        const char = this.owner.SpawnCharacter(this.gameObject.transform.position.add(
            new Vector3(PlotLevels[this.data.level].size / 2 + 1, 2, 0)
        ));
        const level = PlayerManager.Get().GetPlayerDataValue(this.owner.userId, "level");
        char.SetMaxHealth(PlayerLevels[level].maxHealth);
        char.SetHealth(PlayerLevels[level].maxHealth);
        CustomNametag.update.server.FireAllClients(char.id, char.GetHealth());
        char.onHealthChanged.Connect((health) => {
            CustomNametag.update.server.FireAllClients(char.id, health);
        });
    }

    @Server()
    public TryAddOccupancy(position: Vector3, rotation: Quaternion, block: Block): boolean {
        if (!this.CheckOccupancy(position, rotation, block)) return false;
        this.AddOccupancy(position, rotation, block);
        return true;
    }

    @Server()
    public CheckOccupancy(position: Vector3, rotation: Quaternion, block: Block): boolean {
        const occupancy = this.GetOccupancy(position, rotation, block);
        for (let i = 0; i < occupancy.size(); i++) {
            if (this.occupancy.includes(occupancy[i])) return false;
        }
        return true;
    }

    @Server()
    public AddOccupancy(position: Vector3, rotation: Quaternion, block: Block): void {
        const occupancy = this.GetOccupancy(position, rotation, block);
        occupancy.forEach((pos) => {
            this.occupancy.push(pos);
        });
    }

    @Server()
    public RemoveOccupancy(position: Vector3, rotation: Quaternion, block: Block): void {
        const occupancy = this.GetOccupancy(position, rotation, block);
        occupancy.forEach((pos) => {
            this.occupancy.remove(this.occupancy.indexOf(pos));
        });
    }

    @Server()
    public GetOccupancy(position: Vector3, rotation: Quaternion, block: Block): Vector3[] {
        const occupancy = block.occupancy ?? [new Vector3(0, 0, 0)];
        const translatedOccupancy: Vector3[] = [];
        occupancy.forEach((pos) => {
            translatedOccupancy.push(MathUtil.RoundVec(MathUtil.RoundVec(rotation.mul(pos))).add(position));
        });
        return translatedOccupancy;
    }

    @Server()
    public TeleportOwner(): void {
        if (!this.owner || !this.data) return;
        const char = this.owner.character;
        if (!char) return;
        char.Teleport(this.gameObject.transform.position.add(
            new Vector3(PlotLevels[this.data.level].size / 2 + 1, 2, 0)
        ));
    }

    public static GetRotationFromIndex(rotationIndex?: number): Quaternion {
        let rotation = Quaternion.Euler(0, 0, 0);
        if (rotationIndex === 1) rotation = Quaternion.Euler(0, 90, 0);
        if (rotationIndex === 2) rotation = Quaternion.Euler(0, 180, 0);
        if (rotationIndex === 3) rotation = Quaternion.Euler(0, 270, 0);
        return rotation;
    }

    @Server()
    public PlaceBlock(player: Player, blockName: string, position: Vector3, rotationIndex?: number): void {
        position = MathUtil.RoundVec(position);
        if (player !== this.owner) return Msg.Send(player, "This is not your plot!");
        const blockData = BlockList.find(b => b.name === blockName);
        if (!blockData) return Msg.Send(player, "ERROR: No block data!");
        if (PlayerManager.Get().GetPlayerDataValue(player.userId, "resources") < blockData.resourceCost) return Msg.Send(player, "Cannot Place: Low on resources!");
        if (!this.TryAddOccupancy(position, Plot.GetRotationFromIndex(rotationIndex), blockData)) return Msg.Send(player, "Cannot Place: Collides with another object!");
        PlayerManager.Get().UpdatePlayerDataValue(player.userId, "resources", (value) => value - blockData.resourceCost);
        
        const block = Object.Instantiate(
            ResourceManager.Get().blockPrefabs.get(blockName)!,
            this.gameObject.transform.position.add(position),
            Plot.GetRotationFromIndex(rotationIndex),
        );
        block.name = blockName;
        NetworkServer.Spawn(block);
        this.blocks.push(block);
        PlayerManager.Get().UpdatePlayerDataValue(player.userId, "blocksPlaced", (value) => value + 1);
        this.AddPlacedBlockData(blockData, position, rotationIndex);
        SoundManager.Get().PlayAudio("Place", SoundType.Interaction, this.gameObject.transform.position.add(position));
        PlayerActions.GetPlayer(player).Fire("PlaceBlock");
    }

    @Server()
    public AddPlacedBlockData(blockData: Block, position: Vector3, rotationIndex?: number): void {
        position = MathUtil.RoundVec(position);
        this.data?.placedBlocks.push(
            rotationIndex !== 0 && rotationIndex !== undefined ? {
                name: blockData.name,
                health: blockData.maxHealth,
                position: position,
                rotation: rotationIndex,
            } : {
                name: blockData.name,
                health: blockData.maxHealth,
                position: position,
            }
        );
    }

    @Server()
    public LoadBlock(blockName: string, position: Vector3, rotationIndex?: number): void {
        position = MathUtil.RoundVec(position);
        const blockData = BlockList.find(b => b.name === blockName);
        if (blockData) this.AddOccupancy(position, Plot.GetRotationFromIndex(rotationIndex), blockData);
        const block = Object.Instantiate(
            ResourceManager.Get().blockPrefabs.get(blockName)!,
            this.gameObject.transform.position.add(position),
            Plot.GetRotationFromIndex(rotationIndex),
        );
        block.name = blockName;
        NetworkServer.Spawn(block);
        this.blocks.push(block);
    }

    @Server()
    public PlaceBlockServer(blockName: string, position: Vector3, rotationIndex?: number): void {
        const blockData = BlockList.find(b => b.name === blockName);
        if (!blockData) return;
        position = MathUtil.RoundVec(position);
        if (!this.TryAddOccupancy(position, Plot.GetRotationFromIndex(rotationIndex), blockData)) return;
        const block = Object.Instantiate(
            ResourceManager.Get().blockPrefabs.get(blockName)!,
            this.gameObject.transform.position.add(position),
            Plot.GetRotationFromIndex(rotationIndex),
        );
        block.name = blockName;
        NetworkServer.Spawn(block);
        this.blocks.push(block);
        this.AddPlacedBlockData(blockData, position, rotationIndex);
    }

    @Client()
    public static SetTransparency(obj: GameObject, alpha: number = 1): void {
        const colliders = obj.GetComponents<Collider>();
        colliders.forEach((collider) => Destroy(collider));
        const material = obj.GetComponent<Renderer>()?.material;
        if (material) {
            material.SetFloat("_Surface", 1);
            material.SetInt("_ZWrite", 0);
            material.SetInt("_SrcBlend", BlendMode.SrcAlpha);
            material.SetInt("_DstBlend", BlendMode.OneMinusSrcAlpha);
            material.renderQueue = 3000;
            material.color = new Color(material.color.r, material.color.g, material.color.b, alpha);
        }
        for (let i = 0; i < obj.transform.GetChildCount(); i++) this.SetTransparency(obj.transform.GetChild(i).gameObject, alpha);
    }

    @Client()
    public static RenderGhost(blockName: string): void {
        this.ClearGhost();
        const block = Object.Instantiate(
            ResourceManager.Get().blockPrefabs.get(blockName)!,
            new Vector3(0, 0, 0),
            Plot.GetRotationFromIndex(PlayerActionManager.Get().rotationIndex),
        );
        Destroy(block.GetComponent<NetworkTransformBase>()!);
        Destroy(block.GetComponent<NetworkIdentity>()!);
        Destroy(block.GetComponent<EasyShake>()!);
        this.SetTransparency(block, 0.5);
        block.name = `Ghost: ${blockName}`;

        let live = true;

        const update = () => {
            if (!this.ghost || !live) return;
            task.delay(0.1, () => update());
            const res = PlayerActionManager.Get().RaycastClient();
            if (!res[0]) return this.ghost.SetActive(false);
            const pos = MathUtil.RoundVec(res[1].add(res[2].div(10)));
            if (!IsWithinBounds(pos.sub(PlotManager.Get().plotPosition), new Vector3(0, 20, 0), new Vector3(PlotLevels[PlotManager.Get().plotData.level].size, 40, PlotLevels[PlotManager.Get().plotData.level].size))) return this.ghost.SetActive(false);
            this.ghost.transform.SetPositionAndRotation(
                pos,
                Plot.GetRotationFromIndex(PlayerActionManager.Get().rotationIndex)
            )
            this.ghost.SetActive(true);
        }

        this.ghost = block;
        this.disconnectGhostUpdate = () => live = false;

        update();
    }

    @Client()
    public static ClearGhost(): void {
        if (this.disconnectGhostUpdate) {
            this.disconnectGhostUpdate();
            this.disconnectGhostUpdate = undefined;
        }
        if (this.ghost) {
            Destroy(this.ghost);
            this.ghost = undefined;
        }
    }

    @Server()
    public DeleteBlock(player: Player, blockId: number): void {
        if (player !== this.owner) return;
        const block = this.blocks.find((b) => b.GetComponent<NetworkIdentity>()?.netId === blockId);
        if (!block) return PlotManager.Get().logger.Error(`Could not delete block... no placed block found with id: ${blockId}`)
        const blockData = BlockList.find(b => b.name === block.name);
        if (blockData) {
            PlayerManager.Get().UpdatePlayerDataValue(player.userId, "resources", (value) => value + blockData.resourceCost);
        }
        const b = this.data?.placedBlocks.find((b) => b.position === MathUtil.RoundVec(block.transform.position.sub(this.gameObject.transform.position)));
        if (!b) return PlotManager.Get().logger.Error(`Could not delete block... no placed block found at ${MathUtil.RoundVec(block.transform.position.sub(this.gameObject.transform.position))}`)
        this.data?.placedBlocks.remove(this.data!.placedBlocks.indexOf(b));
        if (blockData) this.RemoveOccupancy(b.position, Plot.GetRotationFromIndex(b.rotation), blockData);
        this.blocks.remove(this.blocks.indexOf(block));
        NetworkServer.Destroy(block);
        SoundManager.Get().PlayAudio("Break", SoundType.Interaction, block.gameObject.transform.position);
        PlayerActions.GetPlayer(player).Fire("DeleteBlock");
    }

    @Server()
    public DamageBlock(blockId: number, damage: number, bot?: BotData): void {
        const block = this.blocks.find((b) => b.GetComponent<NetworkIdentity>()?.netId === blockId);
        if (!block) return;
        const b = this.data?.placedBlocks.find((b) => b.position === block.transform.position.sub(this.gameObject.transform.position));
        if (!b) return;
        const data = BlockList.find(b2 => b2.name === b.name);
        if (!data) return;
        const blockBroke = data.onDamaged ? data.onDamaged(b, damage, bot) : OnBlockDamaged(b, damage, bot);
        if (!blockBroke) {
            block.GetComponent<EasyShake>()?.Shake(0.2);
        } else {
            const blockData = this.data?.placedBlocks.remove(this.data!.placedBlocks.indexOf(b));
            this.blocks.remove(this.blocks.indexOf(block));
            NetworkServer.Destroy(block);
            if (blockData) {
                this.RemoveOccupancy(blockData.position, Plot.GetRotationFromIndex(blockData.rotation), data);
            }
        }
        SoundManager.Get().PlayAudio("Break", SoundType.Interaction, block.gameObject.transform.position);
    }

    @Server()
    public LoadPlot(data?: PlotData) {
        if (!data) {
            this.blocks.forEach((block) => {
                NetworkServer.Destroy(block);
            });
            this.blocks = [];
            this.data = undefined;
            this.occupancy = [];
            return;
        }
        data.placedBlocks = data.placedBlocks.map((block) => {
            block.position = MathUtil.RoundVec(LoadVector3(block.position))
            return block;
        });
        this.LoadPlot();
        this.data = data;
        for (let i = 0; i < this.data.placedBlocks.size(); i++) {
            const block = this.data.placedBlocks[i];
            block.position = block.position;
            this.LoadBlock(block.name, block.position, block.rotation);
        }
    }

    @Server()
    public UnloadPlot(): PlotData {
        const data = this.GetPlotSave();
        this.LoadPlot();
        return ObjectUtils.deepCopy(data);
    }

    @Server()
    public GetPlotSave(): PlotData {
        const data = this.data;
        if (!data) throw error("Plot is not loaded");
        data.value = math.round(Plot.GetPlotValue(data));
        return data;
    }

    @Server()
    public LoadPlotSave(linkedSave: string): void {
        if (!this.owner) return;
        const plotSaves = GameManager.Get().data.get(this.owner)?.saves;
        if (!plotSaves) return;
        const save = ObjectUtils.deepCopy(plotSaves[linkedSave]);
        const cost = save.value;
        const currentData = this.UnloadPlot();
        const resources = currentData.value + PlayerManager.Get().GetPlayerDataValue(this.owner.userId, "resources");
        if (resources < cost) {
            Msg.Send(this.owner, `Missing ${cost - resources} resources!`);
            this.LoadPlot(currentData);
            return;
        }
        PlayerManager.Get().SetPlayerDataValue(this.owner.userId, "resources", resources - cost);
        this.LoadPlot(save);
        Msg.Send(this.owner, `Loaded plot from slot ${linkedSave}`);
        PlotManager.Get().logger.Send(`${this.owner.username} loaded plot save: ${linkedSave}`);
    }

    @Server()
    public SetPlotSave(linkedSave: string): void {
        if (!this.owner) return;
        const data = this.GetPlotSave();
        const plotSaves = GameManager.Get().data.get(this.owner)?.saves;
        if (!plotSaves) return;
        data.linkedSave = linkedSave;
        this.data!.linkedSave = linkedSave;
        plotSaves[linkedSave] = ObjectUtils.deepCopy(data);
        Msg.Send(this.owner, `Saved current plot to slot ${linkedSave}`);
        PlotManager.Get().logger.Send(`${this.owner.username} saved current plot to save: ${linkedSave}`);
    }

    @Server()
    public GetRepairCost(): number | void {
        if (!this.owner) return ;
        const data = this.GetPlotSave();
        const plotSaves = GameManager.Get().data.get(this.owner)?.saves;
        if (!plotSaves) return;
        if (!data.linkedSave) return Msg.Send(this.owner, "No linked save detected! save your plot first!");
        const save = plotSaves[data.linkedSave];
        const repairedValue = Plot.GetPlotValue(save);
        return math.round(repairedValue - data.value);
    }

    @Server()
    public Repair(): void {
        if (!this.owner) return;
        const data = this.GetPlotSave();
        const plotSaves = GameManager.Get().data.get(this.owner)?.saves;
        if (!plotSaves) return;
        if (!data.linkedSave) return Msg.Send(this.owner, "No linked save detected! save your plot first!");
        const save = ObjectUtils.deepCopy(plotSaves[data.linkedSave]);
        const repairedValue = Plot.GetPlotValue(save, false);
        const cost = math.round(repairedValue - data.value);
        const resources = PlayerManager.Get().GetPlayerDataValue(this.owner.userId, "resources");
        if (cost > resources) return Msg.Send(this.owner, `Missing ${cost - resources} resources`);
        PlayerManager.Get().UpdatePlayerDataValue(this.owner.userId, "resources", (value) => value - cost);
        this.UnloadPlot();
        save.placedBlocks.forEach((blockData) => {
            const block = BlockList.find(b => b.name === blockData.name);
            if (!block) return;
            blockData.health = block.maxHealth;
        });
        this.LoadPlot(save);
        Msg.Send(this.owner, `Repaired plot!`);
        PlotManager.Get().logger.Send(`${this.owner.username} repaired plot`);
    }

    @Server()
    public static GetPlotValue(data: PlotData, adjustForHealth: boolean = true): number {
        let value = 0;
        data.placedBlocks.forEach((blockData) => {
            const block = BlockList.find(b => b.name === blockData.name);
            if (!block) return;
            value += block.resourceCost * (adjustForHealth ? (blockData.health / block.maxHealth) : 1);
        });
        return value;
    }

    @Server()
    public static RemovedDuplicateBlocks(raw: PlotData): PlotData {
        const data = ObjectUtils.deepCopy(raw);
        data.placedBlocks = [];
        raw.placedBlocks.forEach((block) => {
            if (data.placedBlocks.find((block2) => block2.position === block.position)) return;
            data.placedBlocks.push(block);
        });
        data.value = this.GetPlotValue(data);
        return data;
    }
}