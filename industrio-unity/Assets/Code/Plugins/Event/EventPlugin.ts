import { Constructor } from "@Easy/Core/Shared/Flamework/Types/types";
import Plugin from "Code/PluginManager/Plugin";
import { PluginPriorities } from "../PluginPriorities";
import { NetworkSignal } from "@Easy/Core/Shared/Network/NetworkSignal";
import { WaitFrame } from "@Easy/Core/Shared/Util/TimeUtil";
import { CraftRecipeEvent, DropItemEvent, eventData, EventError, Events, HarvestCropEvent, HitBlockEvent, PickupItemEvent, PlaceBlockEvent, PlowDirtEvent, WaterDirtEvent } from "./Events";
import SectorPlugin from "../Sector/SectorPlugin";
import PlayersPlugin from "../Players/PlayersPlugin";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { ConditionalPluginMethod } from "Code/Utility/Decorators";
import { SectorArea } from "../Sector/SectorType";
import { ZoneAuthActions } from "../Sector/Zone/ZoneAuth";
import { MathUtil } from "@Easy/Core/Shared/Util/MathUtil";
import { Airship } from "@Easy/Core/Shared/Airship";
import { Binding } from "@Easy/Core/Shared/Input/Binding";
import { Mouse } from "@Easy/Core/Shared/UserInput";
import { Game } from "@Easy/Core/Shared/Game";
import { SetTimeout } from "@Easy/Core/Shared/Util/Timer";
import { Signal, SignalPriority } from "@Easy/Core/Shared/Util/Signal";
import { Blocks } from "Code/Data/Build/Blocks";
import { Tools } from "Code/Data/Build/Tools";
import { ToolTypes } from "Code/Data/Build/ToolTypes";
import { CharacterCameraMode } from "@Easy/Core/Shared/Character/LocalCharacter/CharacterCameraMode";
import { FlipUtil } from "Code/Utility/FlipUtil";
import GhostComponent from "Code/Components/GhostComponent";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import { RecipeLists } from "Code/Data/Build/RecipeLists";
import GameManager from "Code/GameManager/GameManager";
import ItemDropComponent from "Code/Components/ItemDropComponent";
import { NetworkUtil } from "@Easy/Core/Shared/Util/NetworkUtil";
import ZonePlugin from "../Sector/Zone/ZonePlugin";
import { NetworkFunction } from "@Easy/Core/Shared/Network/NetworkFunction";
import { Items } from "Code/Data/Build/Items";
import { ItemTags } from "Code/Data/Build/ItemTags";
import { BlockMod, PlacedBlockData } from "../Sector/VoxelZone/Util";
import VoxelZonePlugin from "../Sector/VoxelZone/VoxelZonePlugin";
import { CharacterAnimations } from "Code/GameManager/AnimationContainer";

export default class EventPlugin extends Plugin {
    public readonly priority: number = PluginPriorities.Event;
    public readonly tick: number = 0;
    protected readonly dependencies: Constructor<Plugin>[] = [SectorPlugin, PlayersPlugin];

    private nextId: number = 1;
    private isPrimaryDown: boolean = false;
    private loopedEvent: string | undefined = undefined;
    private timeouts = new Map<Player, string[]>();

    private readonly onFireEvent = new NetworkSignal<[id: number, input: Events["input"]]>("InputPlugin.onFireEvent");
    private onCompleteEvent = new NetworkSignal<[id: number, status: EventError, output: Events["output"] | undefined]>("InputPlugin.onCompleteEvent");
    public onEventOutput = new Signal<[Events["input"], Promise<Events["output"]>]>();
    public readonly onItemDropAdded = new NetworkFunction<[netId: number], [itemId: number]>("EventPlugin.onItemDropAdded");
    public onToolbarSlotSelected = new Signal<number>();
    public onViewModeChanged = new Signal<"Locked" | "Orbit">();
    public viewMode: "Locked" | "Orbit" = "Locked";
    private nextDisablerId = 0;
    private readonly disablers: number[] = [];
    private readonly menuDisablers: number[] = [];
    public isMouseDragging: boolean = false;

    private bin = new Bin();
    private disableMovementBin: Bin;

    protected Initialize(): void {
        this.disableMovementBin = this.bin.Extend();
    }

    protected Shutdown(): void {
        this.bin.Clean();
    }

    public GetInputEnabled(): boolean {
        return this.disablers.isEmpty();
    }

    public GetMenuInputEnabled(): boolean {
        return this.menuDisablers.isEmpty();
    }

    public AddInputDisabler(menuIncluded: boolean = false): () => void {
        if (this.disablers.isEmpty()) {
            this.disableMovementBin.Add(Airship.Characters.ObserveCharacters((char) => {
                if (char.player === Game.localPlayer) char.movement.disableInput = true;
            }));
        }
        const id = this.nextDisablerId++;
        this.disablers.push(id);
        if (menuIncluded) this.menuDisablers.push(id);
        return () => {
            this.disablers.remove(this.disablers.indexOf(id));
            if (menuIncluded) this.menuDisablers.remove(this.menuDisablers.indexOf(id));
            const char = Game.localPlayer.character;
            if (this.disablers.isEmpty() && char) {
                this.disableMovementBin.Clean();
                char.movement.disableInput = false;
            }
        }
    }

    public SetTimeout(player: Player, name: Events["input"]["type"], override?: number): boolean {
        if (eventData.get(name)?.canLoop) this.loopedEvent = name;
        const timeouts = this.timeouts.get(player) ?? [];
        if (timeouts.includes(name)) return false;
        const timeout = ((override ?? eventData.get(name)?.timeout) ?? 0) - ($SERVER ? 0.1 : 0);
        if (timeout !== 0) {
            timeouts.push(name);
            SetTimeout(timeout, () => {
                timeouts.remove(timeouts.indexOf(name));
                if (this.isPrimaryDown && this.loopedEvent === name) this.FirePrimary();
            });
        }
        this.timeouts.set(player, timeouts);
        return true;
    }

    public GetTimeout(player: Player, name: Events["input"]["type"]): boolean {
        if (eventData.get(name)?.canLoop) this.loopedEvent = name;
        const timeouts = this.timeouts.get(player) ?? [];
        if (timeouts.includes(name)) return false;
        return true;
    }

    /**
     * Fires an event from the client to the server
     * @param input The input for the event
     * @param timeout The timeout in seconds
     * @returns The event output from the server
     */
    @ConditionalPluginMethod(Game.IsClient())
    public FireEvent(input: Events["input"], timeout: number, override?: number): Promise<Events["output"]> {
        const res = new Promise<Events["output"]>((resolve, reject, onCancel) => {
            if (!this.SetTimeout(Game.localPlayer, input.type, override)) reject(EventError.Timeout);
            const id = this.nextId++;
            const start = os.time();
            let res: Events["output"] | undefined = undefined;
            let err: EventError | undefined = undefined;
            let complete: boolean = false;
            this.onFireEvent.client.FireServer(id, input);
            const conn = this.onCompleteEvent.client.OnServerEvent((resId, resErr, output) => {
                if (id !== resId) return;
                conn();
                res = output;
                err = resErr;
                complete = true;
            });
            this.bin.Add(conn);

            onCancel(() => conn());

            while (!complete && os.time() - start < timeout) WaitFrame();

            if (err && err !== EventError.None) return reject(err);
            if (os.time() - start >= timeout) return reject(EventError.Timeout);
            resolve(res);
        });
        this.onEventOutput.Fire(input, res);
        return res;
    }

    @ConditionalPluginMethod(Game.IsServer())
    protected InitializeServer(): void {
        this.bin.Add(this.onFireEvent.server.OnClientEvent((player, id, input) => {
            this.onCompleteEvent.server.FireClient(player, ...this.HandleEvent(player, id, input));
        }));
        this.bin.Add(Airship.Players.onPlayerDisconnected.Connect((player) => {
            this.timeouts.delete(player);
        }));

        this.onItemDropAdded.server.SetCallback((player, netId) => {
            return NetworkUtil.GetNetworkIdentity(netId)?.gameObject.GetAirshipComponent<ItemDropComponent>()?.itemId as number;
        });
    }

    @ConditionalPluginMethod(Game.IsServer())
    public HandleEvent(player: Player, id: number, input: Events["input"]): [id: number, status: EventError, output: Events["output"] | undefined] {
        if (!this.GetTimeout(player, input.type)) return [id, EventError.Timeout, undefined];
        try {
            switch (input.type) {
                case "place-block":
                    return [id, EventError.None, this.HandlePlaceBlock(player, input)];
                case "hit-block":
                    return [id, EventError.None, this.HandleHitBlock(player, input)];
                case "plow-dirt":
                    return [id, EventError.None, this.HandlePlowDirt(player, input)];
                case "water-dirt":
                    return [id, EventError.None, this.HandleWaterDirt(player, input)];
                case "craft-recipe":
                    return [id, EventError.None, this.HandleCraftRecipe(player, input)];
                case "drop-item":
                    return [id, EventError.None, this.HandleDropItem(player, input)];
                case "pickup-item":
                    return [id, EventError.None, this.HandlePickupItem(player, input)];
                case "harvest-crop":
                    return [id, EventError.None, this.HandleHarvestCrop(player, input)];
                default:
                    break;
            }
            return [id, EventError.InvalidEvent, undefined];
        } catch (e) {
            this.logger.Warn(`Error when running event ${input.type} for ${player.username}: ${e}`);
            return [id, EventError.Failed, undefined];
        }
    }

    @ConditionalPluginMethod(Game.IsServer())
    public HandlePlaceBlock(player: Player, input: PlaceBlockEvent["input"]): PlaceBlockEvent["output"] {
        const user = this.GetRef(PlayersPlugin).GetUser(player);
        if (!user) throw `No user for ${player.username}`;
        const zone = this.GetRef(SectorPlugin).GetPlayerLocation(player);
        if (!zone) throw `No zone for ${player.username}`;
        if (zone[0] !== SectorArea.PlayerZones) throw `Cannot place blocks outside of PlayerZones area`;
        if (!zone[1].IsAuthorized(player, ZoneAuthActions.Build)) throw `$${player.username} is not authorized to build in current zone`;
        const item = user.GetEquippedItem();
        if (!item) throw "invalid item";
        const block = Blocks.FromID(item.id);
        if (!block) throw "invalid block";
        const res = zone[1].PlayerPlaceBlock(user, block.id, MathUtil.RoundVec(MathUtil.RoundVec(input.position)), input.rotation);
        if (res[0]) {
            this.GetRef(PlayersPlugin).SendPlayerAnimation(user, CharacterAnimations.PlaceBlock);
            this.SetTimeout(player, input.type);
        }
    }

    @ConditionalPluginMethod(Game.IsServer())
    public HandleHitBlock(player: Player, input: HitBlockEvent["input"]): HitBlockEvent["output"] {
        const user = this.GetRef(PlayersPlugin).GetUser(player);
        if (!user) throw `No user for ${player.username}`;
        if (!user.player.character) throw `No character for ${player.username}`;
        const item = user.GetEquippedItem();
        if (!item) throw "No item equipped";
        const tool = Tools.FromID(item.id);
        if (!tool) throw "No tool equipped";
        if (!tool.toolTypes.includes(ToolTypes.BlockBreaker)) throw "Invalid tool type";
        const zone = this.GetRef(SectorPlugin).GetPlayerLocation(player);
        if (!zone) throw `No zone for ${player.username}`;
        if (zone[0] !== SectorArea.PlayerZones) throw `Cannot break blocks in the hub`;
        if (!zone[1].IsAuthorized(player, ZoneAuthActions.Build)) throw `$${player.username} is not authorized to break blocks in current zone`;
        const distance = input.position.Distance(user.player.character.movement.GetPosition());
        if (distance > 14) return;
        const pos = MathUtil.RoundVec(MathUtil.RoundVec(input.position));
        const blockData = zone[1].GetPlacedBlock(pos);
        if (!blockData) throw "No block data";
        let validTool = false;
        if (blockData.block.tools.isEmpty()) validTool = true;
        for (let i = 0; i < blockData.block.tools.size(); i++) {
            if (!tool.toolTypes.includes(blockData.block.tools[i])) continue;
            validTool = true;
            break;
        }
        const data = zone[1].PlayerHitBlock(user, pos, validTool ? tool.damage : tool.damage / 2, tool.toolTypes.includes(ToolTypes.Godly));
        if (!data[0]) throw data[1];
        this.SetTimeout(player, input.type, tool.swingSpeed);
        return {
            block: data[1][0],
            broke: data[1][1],
            health: data[1][2],
            lastHealth: data[1][3],
            position: pos,
        }
    }

    @ConditionalPluginMethod(Game.IsServer())
    public HandleHarvestCrop(player: Player, input: HarvestCropEvent["input"]): HarvestCropEvent["output"] {
        const user = this.GetRef(PlayersPlugin).GetUser(player);
        if (!user) throw `No user for ${player.username}`;
        if (!user.player.character) throw `No character for ${player.username}`;
        const zone = this.GetRef(SectorPlugin).GetPlayerLocation(player);
        if (!zone) throw `No zone for ${player.username}`;
        if (zone[0] !== SectorArea.PlayerZones) throw `Cannot break blocks in the hub`;
        if (!zone[1].IsAuthorized(player, ZoneAuthActions.Break)) throw `${player.username} is not authorized to break blocks in current zone`;
        const distance = input.position.Distance(user.player.character.movement.GetPosition());
        if (distance > 14) return;
        const pos = MathUtil.RoundVec(MathUtil.RoundVec(input.position));
        const blockData = zone[1].GetPlacedBlock(pos);
        if (!blockData) throw "No block data";
        const item = Items.FromID(blockData.block.id);
        if (!item) throw "No item class";
        if (!item.tags.includes(ItemTags.Harvestable)) throw "Item is not harvestable";
        zone[1].PlayerBreakBlock(user, blockData);
        this.GetRef(PlayersPlugin).SendPlayerAnimation(user, CharacterAnimations.Grab);
        this.SetTimeout(player, input.type);
    }

    @ConditionalPluginMethod(Game.IsServer())
    public HandlePlowDirt(player: Player, input: PlowDirtEvent["input"]): undefined {
        const user = this.GetRef(PlayersPlugin).GetUser(player);
        if (!user) throw `No user for ${player.username}`;
        const item = user.GetEquippedItem();
        if (!item) throw "No item equipped";
        const tool = Tools.FromID(item.id);
        if (!tool) throw "No tool equipped";
        if (!tool.toolTypes.includes(ToolTypes.Plow)) throw "Invalid tool type";
        const zone = this.GetRef(SectorPlugin).GetPlayerLocation(player);
        if (!zone) throw `No zone for ${player.username}`;
        if (zone[0] !== SectorArea.PlayerZones) throw `Cannot plow dirt in the hub`;
        if (!zone[1].IsAuthorized(player, ZoneAuthActions.Build)) throw `$${player.username} is not authorized to modify blocks in current zone`;
        const pos = MathUtil.RoundVec(MathUtil.RoundVec(input.position));
        const blockData = zone[1].GetPlacedBlock(pos);
        if (!blockData) throw "No block data";
        if (blockData.block.id !== Blocks.FromConstructor(Blocks.Grass).id) throw "can only plow dirt";
        const data = blockData.GetData(BlockMod.GetDefaultGrass());
        data.Grass.Plowed = !data.Grass.Plowed;
        blockData.UpdateData(data);
        zone[1].SetVoxelCustomData(blockData, user);
        this.SetTimeout(player, input.type);
    }

    @ConditionalPluginMethod(Game.IsServer())
    public HandleWaterDirt(player: Player, input: WaterDirtEvent["input"]): undefined {
        const user = this.GetRef(PlayersPlugin).GetUser(player);
        if (!user) throw `No user for ${player.username}`;
        const item = user.GetEquippedItem();
        if (!item) throw "No item equipped";
        const tool = Tools.FromID(item.id);
        if (!tool) throw "No tool equipped";
        if (!tool.toolTypes.includes(ToolTypes.WateringCan)) throw "Invalid tool type";
        const zone = this.GetRef(SectorPlugin).GetPlayerLocation(player);
        if (!zone) throw `No zone for ${player.username}`;
        if (zone[0] !== SectorArea.PlayerZones) throw `Cannot water dirt in the hub`;
        if (!zone[1].IsAuthorized(player, ZoneAuthActions.Build)) throw `$${player.username} is not authorized to modify blocks in current zone`;
        const pos = MathUtil.RoundVec(MathUtil.RoundVec(input.position));
        const blockData = zone[1].GetPlacedBlock(pos);
        if (!blockData) throw "No block data";
        if (blockData.block.id !== Blocks.FromConstructor(Blocks.Grass).id) throw "can only water dirt";
        const data = blockData.GetData(BlockMod.GetDefaultGrass());
        data.Grass.Watered = tool.damage;
        blockData.UpdateData(data);
        zone[1].SetVoxelCustomData(blockData, user);
        this.SetTimeout(player, input.type);
    }

    @ConditionalPluginMethod(Game.IsServer())
    public HandleCraftRecipe(player: Player, input: CraftRecipeEvent["input"]): undefined {
        const user = this.GetRef(PlayersPlugin).GetUser(player);
        if (!user) throw `No user for ${player.username}`;
        const recipe = RecipeLists.FromID(input.listId)?.recipes[input.recipeIndex];
        if (!recipe) throw "Invalid recipe";
        if (!user.inventory.TrySwapItems(recipe.GetCraftInput(input.quantity), recipe.GetCraftOutput(input.quantity))) throw "Cannot take or give items";
        this.SetTimeout(player, input.type);
    }

    @ConditionalPluginMethod(Game.IsServer())
    public HandleDropItem(player: Player, input: DropItemEvent["input"]): undefined {
        const user = this.GetRef(PlayersPlugin).GetUser(player);
        if (!user) throw `No user for ${player.username}`;
        const zone = this.GetRef(SectorPlugin).GetPlayerLocation(player);
        if (!zone) throw `No zone for ${player.username}`;
        const itemId = user.container.GetMapKey("toolbar", tostring(user.container.GetMapKey("toolbar", "A")!))!;
        if (itemId === 0) throw "No item equipped";
        if (Items.FromID(itemId)?.tags.includes(ItemTags.StarterItem) && user.inventory.GetQuantity(itemId) < 2) throw "Cannot drop last starter item";
        if (user.inventory.GetQuantity(itemId) < 1) throw "Missing item";
        if (!zone[1].IsAuthorized(user.player, ZoneAuthActions.Drop)) throw "Not authorized";
        if (!user.inventory.TryTake(itemId, 1)) throw "Could not take item";
        const char = player.character;
        if (!char ) throw "No character";
        const conn = player.networkIdentity.connectionToClient;
        if (!conn) throw "No network connection";
        const pos = char.movement.GetPosition().add(char.movement.GetLookVector()).add(new Vector3(0, 1, 0));
        const drop = Instantiate(GameManager.Get().misc.ItemDrop, pos, Quaternion.identity, GameManager.Get().transform);
        const dropComponent = drop.GetAirshipComponent<ItemDropComponent>()!;
        dropComponent.InitializeServer(itemId, zone[1] as ZonePlugin);
        dropComponent.ownerId = player.userId;
        NetworkServer.Spawn(drop, conn);
        user.AddDrop(dropComponent);
        this.SetTimeout(player, input.type);
    }

    @ConditionalPluginMethod(Game.IsServer())
    public HandlePickupItem(player: Player, input: PickupItemEvent["input"]): undefined {
        const user = this.GetRef(PlayersPlugin).GetUser(player);
        if (!user) throw `No user for ${player.username}`;
        const zone = this.GetRef(SectorPlugin).GetPlayerLocation(player);
        if (!zone) throw `No zone for ${player.username}`;
        const drop = NetworkUtil.GetNetworkIdentity(input.netId)?.gameObject.GetAirshipComponent<ItemDropComponent>();
        if (!drop) throw `No drop found with id ${input.netId}`;
        if (drop.GetOwner() !== player && !zone[1].IsAuthorized(user.player, ZoneAuthActions.Pickup)) throw "Not authorized";
        drop.Pickup(player);
        this.GetRef(PlayersPlugin).SendPlayerAnimation(user, CharacterAnimations.Grab);
        this.SetTimeout(player, input.type);
    }

    @ConditionalPluginMethod(Game.IsClient())
    public SetViewMode(mode: "Orbit" | "Locked"): void {
        switch (mode) {
            case "Orbit":
                Airship.Camera.SetMode(CharacterCameraMode.Orbit);
                break;
            case "Locked":
                Airship.Camera.SetMode(CharacterCameraMode.Fixed);
                break;
            default:
                break;
        }
        this.viewMode = mode;
        this.onViewModeChanged.Fire(mode);
    }

    @ConditionalPluginMethod(Game.IsClient())
    private ToggleViewMode(): void {
        switch (this.viewMode) {
            case "Orbit":
                this.SetViewMode("Locked");
                break;
            case "Locked":
                this.SetViewMode("Orbit");
                break;
            default:
                break;
        }
    }

    @ConditionalPluginMethod(Game.IsClient())
    protected InitializeClient(): void {
        this.SetViewMode("Locked");
        Airship.Settings.AddToggle("Lock Target To Crosshair", false);
        Airship.Settings.AddToggle("Enable Item Dropping", true);
        Airship.Settings.AddToggle("Enable Tool Dropping", false);

        if (!Game.IsMobile()) {
            Airship.Input.CreateAction("Primary", Binding.MouseButton(MouseButton.LeftButton));
            Airship.Input.CreateAction("Change View Mode", Binding.Key(Key.Backquote));
            this.bin.Add(Airship.Input.OnDown("Change View Mode").Connect(() => {
                if (!this.GetInputEnabled()) return;
                this.ToggleViewMode();
            }));
            Airship.Input.CreateAction("Unlock Mouse", Binding.Key(Key.LeftAlt));
            Airship.Input.CreateAction("Open Inventory", Binding.Key(Key.E));
            Airship.Input.CreateAction("Interact", Binding.Key(Key.F));

            Airship.Input.CreateAction("Rotate", Binding.Key(Key.R));
            Airship.Input.CreateAction("Flip", Binding.Key(Key.G));
            Airship.Input.CreateAction("Drop", Binding.Key(Key.Q));
            Airship.Input.CreateAction("Pickup", Binding.Key(Key.F));

            const LoadToolbarSlotAction = (slot: number) => {
                Airship.Input.CreateAction(`Toolbar Slot ${slot}`, Binding.Key(40 + slot));
                this.bin.Add(Airship.Input.OnDown(`Toolbar Slot ${slot}`).Connect(() => {
                    if (!this.GetInputEnabled()) return;
                    this.onToolbarSlotSelected.Fire(slot);
                }));
            }

            for (let i = 1; i <= 8; i++) LoadToolbarSlotAction(i);

            this.bin.Add(Airship.Input.OnDown("Primary").Connect(() => {
                if (!this.GetInputEnabled()) return;
                if (Mouse.IsOverUI()) return;
                this.isPrimaryDown = true;
                this.FirePrimary();
            }));
            this.bin.Add(Airship.Input.OnUp("Primary").Connect(() => {
                this.isPrimaryDown = false;
                this.loopedEvent = undefined;
            }));

            let lock: (() => void) | undefined = undefined;
            this.bin.Add(Airship.Input.OnDown("Unlock Mouse").Connect(() => {
                if (!this.GetInputEnabled()) return;
                if (lock !== undefined) {
                    lock();
                    lock = undefined;
                    return;
                }
                lock = Mouse.AddUnlocker();
            }));
        } else {
            Airship.Settings.AddToggle("Tap For Primary Action", false);

            Airship.Input.CreateMobileButton("Rotate", new Vector2(-80, 80), {
                icon: "Assets/Resources/Icons/Rotate.png",
            });
            Airship.Input.HideMobileButtons("Rotate");

            Airship.Input.CreateMobileButton("Flip", new Vector2(-80, 200), {
                icon: "Assets/Resources/Icons/Flip.png",
            });
            Airship.Input.HideMobileButtons("Flip");

            Airship.Input.CreateMobileButton("Primary", new Vector2(-300, 400), {
                icon: "Assets/Resources/Icons/Primary.png",
            });
            Airship.Input.HideMobileButtons("Primary");

            Airship.Input.CreateMobileButton("Drop", new Vector2(-400, 400), {
                icon: "Assets/Resources/Icons/Drop.png",
            });
            Airship.Input.HideMobileButtons("Drop");
        }

        task.spawn(() => {
            const user = this.GetRef(PlayersPlugin).WaitForUser(Game.localPlayer);
            const itemBin = this.bin.Extend();
            this.bin.Add(user.ConnectEquippedItemChanged((item) => {
                itemBin.Clean();
                if (item) {
                    if (Airship.Settings.GetToggle("Enable Item Dropping")) Airship.Input.ShowMobileButtons("Drop");
                    const block = Blocks.FromID(item.id);
                    const tool = Tools.FromID(item.id);

                    if (Airship.Settings.GetToggle("Enable Item Dropping") && (tool && Airship.Settings.GetToggle("Enable Tool Dropping") || !tool)) {
                        itemBin.Add(Airship.Input.OnDown("Drop").Connect(() => {
                            if (!this.GetInputEnabled()) return;
                            this.FireDropItem();
                        }));
                    }

                    if (tool) {
                        if (!Airship.Settings.GetToggle("Enable Tool Dropping")) Airship.Input.HideMobileButtons("Drop");
                        Airship.Input.ShowMobileButtons("Primary");
                        return;
                    }
                    if (block) {
                        if (block.canPlaceOnSide || block.canPlaceUpsideDown) Airship.Input.ShowMobileButtons("Flip");
                        if (block.canRotate) Airship.Input.ShowMobileButtons("Rotate");
                        Airship.Input.ShowMobileButtons("Primary");
                        user.container.SetKey("blockPlacementRotation", 0);
                        user.container.SetKey("blockPlacementSide", 0);
                        if (block.canRotate) itemBin.Add(Airship.Input.OnDown("Rotate").Connect(() => {
                            if (!this.GetInputEnabled()) return;
                            user.container.UpdateKey("blockPlacementRotation", (value) => FlipUtil.GetNextRotation(block, value));
                        }));
                        if (block.canPlaceOnSide || block.canPlaceUpsideDown) itemBin.Add(Airship.Input.OnDown("Flip").Connect(() => {
                            if (!this.GetInputEnabled()) return;
                            user.container.UpdateKey("blockPlacementSide", (value) => FlipUtil.GetNextSide(block, value));
                        }));
                        return;
                    }
                }
                Airship.Input.HideMobileButtons("Flip");
                Airship.Input.HideMobileButtons("Rotate");
                Airship.Input.HideMobileButtons("Primary");
                Airship.Input.HideMobileButtons("Drop");
            }, SignalPriority.LOW));
        });
    }

    @ConditionalPluginMethod(Game.IsClient())
    public TickClient(): void {
        if (Game.IsMobile() && Airship.Settings.GetToggle("Tap For Primary Action")) {
            if (!this.GetInputEnabled()) return;
            if(Input.touchCount > 0 && Input.GetTouch(0).phase === TouchPhase.Began && !this.isPrimaryDown) {
                this.isPrimaryDown = true;
                this.FirePrimary();
            } else if (Input.touchCount === 0 && this.isPrimaryDown) {
                this.isPrimaryDown = false;
                this.loopedEvent = undefined;
            }
        }
    }

    @ConditionalPluginMethod(Game.IsClient())
    public FirePrimary(): void {
        const user = this.GetRef(PlayersPlugin).GetUser(Game.localPlayer);
        const item = user.GetEquippedItem();
        if (!item) return;

        const zone = this.GetRef(PlayersPlugin).GetUserActiveZone(user.player);
        if (!zone) return;

        if (zone[0] === SectorArea.PlayerZones) {
            const block = Blocks.FromID(item.id);
            if (block !== undefined) {
                if (!GhostComponent.isValid) return;
                const res = zone[1].RaycastVoxelClient("Outset", true);
                if (!res) return;
                const flip = FlipUtil.GetFlip(user.container.GetKey("blockPlacementRotation"), user.container.GetKey("blockPlacementSide"));
                const res2 = block.CheckPlacement(zone[1] as VoxelZonePlugin, new PlacedBlockData(res.position, block, flip));
                if (!res2[0]) return this.logger.Warn(res2[1] as string);
                this.FirePlaceBlock(res.position, flip);
                return;
            }

            const tool = Tools.FromID(item.id);
            if (tool !== undefined && tool.toolTypes.includes(ToolTypes.BlockBreaker)) {
                const res = zone[1].RaycastBlockClient();
                if (!res) return;
                this.FireHitBlock(res.data.position, res.normal);
                return;
            }

            if (tool !== undefined && tool.toolTypes.includes(ToolTypes.Plow)) {
                const res = zone[1].RaycastBlockClient();
                if (!res || res.data.block.id !== Blocks.FromConstructor(Blocks.Grass).id) return;
                this.FirePlowDirt(res.data.position, res.normal);
                return;
            }

            if (tool !== undefined && tool.toolTypes.includes(ToolTypes.WateringCan)) {
                const res = zone[1].RaycastBlockClient();
                if (!res || res.data.block.id !== Blocks.FromConstructor(Blocks.Grass).id) return;
                this.FireWaterDirt(res.data.position, res.normal);
                return;
            }
        }
    }

    @ConditionalPluginMethod(Game.IsClient())
    public FirePlaceBlock(position: Vector3, rotation: number): void {
        this.FireEvent({
            type: "place-block",
            position: position,
            rotation: rotation,
        }, 5).await();
    }

    @ConditionalPluginMethod(Game.IsClient())
    public FireHitBlock(position: Vector3, normal: Vector3): void {
        this.FireEvent({
            type: "hit-block",
            position: position,
            normal: normal,
        }, 5).await();
    }

    @ConditionalPluginMethod(Game.IsClient())
    public FireHarvestCrop(position: Vector3): void {
        this.FireEvent({
            type: "harvest-crop",
            position: position,
        }, 5).await();
    }

    @ConditionalPluginMethod(Game.IsClient())
    public FirePlowDirt(position: Vector3, normal: Vector3): void {
        this.FireEvent({
            type: "plow-dirt",
            position: position,
        }, 5).await();
    }

    @ConditionalPluginMethod(Game.IsClient())
    public FireWaterDirt(position: Vector3, normal: Vector3): void {
        this.FireEvent({
            type: "water-dirt",
            position: position,
        }, 5).await();
    }

    @ConditionalPluginMethod(Game.IsClient())
    public FireCraftRecipe(listId: number, recipeIndex: number, quantity: number): boolean {
        return this.FireEvent({
            type: "craft-recipe",
            listId: listId,
            recipeIndex: recipeIndex,
            quantity: quantity,
        }, 5).await()[0];
    }

    @ConditionalPluginMethod(Game.IsClient())
    public FireDropItem(): boolean {
        return this.FireEvent({
            type: "drop-item",
        }, 5).await()[0];
    }

    @ConditionalPluginMethod(Game.IsClient())
    public FirePickupDropItem(netId: number): boolean {
        return this.FireEvent({
            type: "pickup-item",
            netId: netId,
        }, 5).await()[0];
    }
}