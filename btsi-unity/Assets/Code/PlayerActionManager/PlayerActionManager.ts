import { Airship } from "@Easy/Core/Shared/Airship";
import { Game } from "@Easy/Core/Shared/Game";
import { NetworkFunction } from "@Easy/Core/Shared/Network/NetworkFunction";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { GameLayer } from "@Easy/Core/Shared/Util/Layer";
import { SetTimeout } from "@Easy/Core/Shared/Util/Timer";
import { Binding } from "@Easy/Core/Shared/Input/Binding";
import PlayerManager from "Code/PlayerManager/PlayerManager";
import RoundManager from "Code/GameManager/RoundManager";
import { WeaponItem, WeaponItems } from "Code/Data/WeaponItems";
import { HealthItems } from "Code/Data/HealthItems";
import ResourceSpawner from "Code/ResourceSpawner";
import ResourceManager, { Animations } from "Code/Data/ResourceManager";
import { NetworkSignal } from "@Easy/Core/Shared/Network/NetworkSignal";
import { Mouse } from "@Easy/Core/Shared/UserInput";
import BotSpawner from "Code/BotSpawner";
import PlayerGui from "Code/PlayerGui/PlayerGui";
import { MathUtil } from "@Easy/Core/Shared/Util/MathUtil";
import SoundManager, { SoundType } from "@RaynboGames/Core/Code/SoundManager";
import PlotManager from "Code/Plot/PlotManager";
import AnimationManager from "@RaynboGames/Core/Code/AnimationManager";
import Plot from "Code/Plot/Plot";
import PlayerActions from "./PlayerActions";
import Msg from "Code/PlayerGui/Msg";

export enum ToolbarSlotType {
    Weapon = "Weapon",
    HealthItem = "Health Item",
    BuildMode = "Build Mode",
    PickBlock = "Pick Block",
    EnablePlacement = "Enable Placement",
    Rotate = "Rotate Placement",
    Delete = "Delete",
}

@AirshipComponentMenu("Survival Island/Singletons/Player Action Manager")
export default class PlayerActionManager extends AirshipSingleton {
    public useAction = new NetworkFunction<ToolbarSlotType, boolean>("PlayerActionManager.useAction");
    public pickBlock = new NetworkFunction<[id: number], [name: string | undefined]>("PlayerActionManager.pickBlock");
    public placeBlock = new NetworkSignal<[pos: Vector3, rotation: number, block: string]>("PlayerActionManager.placeBlock");
    public deleteBlock = new NetworkSignal<[blockId: number]>("PlayerActionManager.deleteBlock");
    public updatePlayerAccessory = new NetworkSignal<string>("PlayerActionManager.updatePlayerAccessory");
    public setPlayerAccessory = new NetworkSignal<[userId: string, name: string]>("PlayerActionManager.setPlayerAccessory");
    public equipItem = new NetworkSignal<[t: "HealthItem" | "WeaponItem", name: string]>("PlayerActionManager.equipItem");
    public buyItem = new NetworkSignal<[t: "HealthItem" | "WeaponItem", name: string]>("PlayerActionManager.buyItem");
    public timeouts = new Map<Player, ToolbarSlotType[]>();

    public activeToolbarSlot: ToolbarSlotType | undefined = undefined;
    public selectedBlock: string = "Plastic Block";
    public rotationIndex: number = 0;
    private mouseUnlocker: undefined | (() => void) = undefined;
    private isPrimaryDown: boolean = false;

    public teleport = new NetworkSignal<[destination: string]>("PlayerActionManager.teleport");

    public Initialize(): void {
        if ($SERVER) this.InitializeServer();
        if ($CLIENT) this.InitializeClient();
    }

    @Client()
    private InitializeClient(): void {
        Airship.Settings.AddToggle("Crosshair Locked Selection", true);
        Airship.Input.CreateAction(ToolbarSlotType.Weapon, Binding.Key(Key.Digit1));
        Airship.Input.CreateAction(ToolbarSlotType.HealthItem, Binding.Key(Key.Digit2));
        Airship.Input.CreateAction(ToolbarSlotType.BuildMode, Binding.Key(Key.Digit3));
        Airship.Input.CreateAction(ToolbarSlotType.EnablePlacement, Binding.Key(Key.Digit1));
        Airship.Input.CreateAction(ToolbarSlotType.Delete, Binding.Key(Key.Digit2));
        Airship.Input.CreateAction(ToolbarSlotType.PickBlock, Binding.Key(Key.Digit4));
        Airship.Input.CreateAction(ToolbarSlotType.Rotate, Binding.Key(Key.R));
        Airship.Input.CreateAction("Pick World Block", Binding.MouseButton(MouseButton.MiddleButton));
        Airship.Input.CreateAction("Primary Action", Binding.MouseButton(MouseButton.LeftButton));
        if (Game.IsMobile()) Airship.Input.CreateMobileButton("Primary Action", new Vector2(-300, 300));
        Airship.Input.OnDown("Primary Action").Connect(() => {
            this.isPrimaryDown = true;
            this.UsePrimary();
        });
        Airship.Input.OnUp("Primary Action").Connect(() => {
            this.isPrimaryDown = false;
        });
        Airship.Input.CreateAction("Toggle Mouse Lock", Binding.Key(Key.LeftAlt));
        Airship.Input.OnDown("Toggle Mouse Lock").Connect(() => {
            if (this.mouseUnlocker) {
                this.mouseUnlocker();
                this.mouseUnlocker = undefined;
            }
            else this.mouseUnlocker = Mouse.AddUnlocker();
        });
        Airship.Input.OnDown("Pick World Block").Connect(() => {
            if (PlayerGui.Get().activeToolbar !== PlayerGui.Get().buildToolbarGui) return;
            const res = this.RaycastClient();
            if (!res[0]) return;
            const id = res[3].gameObject.GetComponent<NetworkIdentity>()?.netId ?? res[3].gameObject.GetComponentInParent<NetworkIdentity>()?.netId;;
            if (!id) return;
            const name = this.pickBlock.client.FireServer(id);
            if (!name) return;
            PlayerActionManager.Get().selectedBlock = name;
            const slot = PlayerGui.Get().buildToolbarGui.GetSlot(ToolbarSlotType.EnablePlacement);
            slot.Activate();
            const icon = slot.transform.FindChild("Icon").GetComponent<RawImage>();
            if (icon) icon.texture = ResourceManager.Get().icons.get(name)!;
        });

        this.setPlayerAccessory.client.OnServerEvent((userId, name) => this.SetPlayerAccessory(userId, name));
        Game.localPlayer.ObserveCharacter((character) => {
            const data = PlayerManager.Get().GetPlayerData(Game.localPlayer.userId);
            if (!data) return;
            PlayerGui.Get().Reset();
            this.updatePlayerAccessory.client.FireServer(
                this.activeToolbarSlot === ToolbarSlotType.Weapon ? data.equippedWeaponItem : 
                this.activeToolbarSlot === ToolbarSlotType.HealthItem ? data.equippedHealthItem : 
                this.activeToolbarSlot === ToolbarSlotType.EnablePlacement ? this.selectedBlock : ""
            );
        });
    }

    @Client()
    private UsePrimary(): void {
        if (EventSystem.current.IsPointerOverGameObject()) return;
        if ((this.activeToolbarSlot === ToolbarSlotType.EnablePlacement)) return this.PlaceBlockClient();
        if (this.activeToolbarSlot === ToolbarSlotType.Delete) return this.DeleteBlockClient();
        if (this.activeToolbarSlot === ToolbarSlotType.Weapon) return this.UseWeaponClient();
        if (this.activeToolbarSlot === ToolbarSlotType.HealthItem) return this.UseHealthItemClient();
    }

    @Client()
    private PlaceBlockClient(): void {
        const res = this.RaycastClient();
        if (!res[0]) return;
        const pos = MathUtil.RoundVec(res[1].add(res[2].div(10)));
        this.placeBlock.client.FireServer(pos, this.rotationIndex, this.selectedBlock);
    }

    @Client()
    private DeleteBlockClient(): void {
        const res = this.RaycastClient();
        if (!res[0]) return;
        const id = res[3].gameObject.GetComponent<NetworkIdentity>()?.netId ?? res[3].gameObject.GetComponentInParent<NetworkIdentity>()?.netId;;
        if (!id) return;
        this.deleteBlock.client.FireServer(id);
    }

    @Client()
    public RaycastClient() {
        let position: Vector3;
        if(Input.touchCount > 0) {
            position = new Vector3(Input.GetTouch(0).position.x, Input.GetTouch(0).position.y, 0);
        } else {
            position = Input.mousePosition;
        }

        if (Airship.Settings.GetToggle("Crosshair Locked Selection")) position = PlayerGui.Get().GetCenterPosition();

        const ray = Airship.Camera.cameraSystem!.GetActiveCamera().ScreenPointToRay(position);
        return Physics.Raycast(ray.origin, ray.direction, 20, LayerMask.InvertMask(GameLayer.GAMELAYER_1));
    }

    @Client()
    public SwitchActiveToolbarSlot(slot: ToolbarSlotType, active: boolean): void {
        if (!active) {
            if (slot === ToolbarSlotType.PickBlock) PlayerGui.Get().blockSelectionGui.Shutdown();
            if (slot === ToolbarSlotType.EnablePlacement) Plot.ClearGhost();
            this.updatePlayerAccessory.client.FireServer("");
            return;
        }
        const data = PlayerManager.Get().GetPlayerData(Game.localPlayer.userId);
        if (!data) return;
        this.updatePlayerAccessory.client.FireServer(
            this.activeToolbarSlot === ToolbarSlotType.Weapon ? data.equippedWeaponItem : 
            this.activeToolbarSlot === ToolbarSlotType.HealthItem ? data.equippedHealthItem : 
            this.activeToolbarSlot === ToolbarSlotType.EnablePlacement ? this.selectedBlock : ""
        );
        if (slot === ToolbarSlotType.BuildMode) PlayerGui.Get().ToggleBuildMode();
        if (slot === ToolbarSlotType.PickBlock) PlayerGui.Get().blockSelectionGui.Initialize();
        if (slot === ToolbarSlotType.EnablePlacement) Plot.RenderGhost(this.selectedBlock);
        if (slot === ToolbarSlotType.Rotate) {
            this.rotationIndex += 1;
            if (this.rotationIndex > 3) this.rotationIndex = 0;
            PlayerGui.Get().buildToolbarGui.GetSlot(ToolbarSlotType.EnablePlacement).Activate();
        }
    }

    @Server()
    private UpdatePlayerAccessory(player: Player, name: string): void {
        this.setPlayerAccessory.server.FireAllClients(player.userId, name);
    }

    @Client()
    private SetPlayerAccessory(userId: string, name: string): void {
        const char = Airship.Players.FindByUserId(userId)?.character;
        if (!char) return;
        char.accessoryBuilder.RemoveBySlot(AccessorySlot.RightHand);
        const prefab = ResourceManager.Get().accessoryPrefabs.get(name);
        if (!prefab) return;
        const component = prefab.GetComponent<AccessoryComponent>();
        if (!component) return;
        component.gameObject.GetComponents<Collider>().forEach((c) => c.enabled = false);
        component.gameObject.GetComponentsInChildren<Collider>().forEach((c) => c.enabled = false);
        char.accessoryBuilder.Add(component);
    }

    @Server()
    private InitializeServer(): void {
        this.useAction.server.SetCallback((player, action) => this.UseActionServer(player, action));
        this.updatePlayerAccessory.server.OnClientEvent((player, slot) => this.UpdatePlayerAccessory(player, slot));
        this.equipItem.server.OnClientEvent((player, t, name) => {
            const owned = t === "HealthItem" ? PlayerManager.Get().GetPlayerDataValue(player.userId, "unlockedHealthItems") : PlayerManager.Get().GetPlayerDataValue(player.userId, "unlockedWeapons");
            if (!owned.includes(name)) return;
            this.UpdatePlayerAccessory(player, name);
            if (t === "HealthItem") PlayerManager.Get().SetPlayerDataValue(player.userId, "equippedHealthItem", name);
            if (t === "WeaponItem") PlayerManager.Get().SetPlayerDataValue(player.userId, "equippedWeaponItem", name);
            PlayerActions.GetPlayer(player).Fire("EquipItem");
        });
        this.buyItem.server.OnClientEvent((player, t, name) => {
            const data = PlayerManager.Get().GetPlayerData(player.userId);
            if (!data) return;
            const owned = t === "HealthItem" ? data.unlockedHealthItems : data.unlockedWeapons;
            if (owned.includes(name)) return;
            const item = t === "HealthItem" ? HealthItems.find(i => i.name === name) : WeaponItems.find(i => i.name === name);
            if (!item) return;
            if (
                item.gemsCost <= data.gems ||
                item.resourceCost <= data.resources ||
                item.levelReq <= data.level
            ) {
                PlayerManager.Get().UpdatePlayerDataValue(player.userId, "gems", (value) => value - item.gemsCost);
                PlayerManager.Get().UpdatePlayerDataValue(player.userId, "resources", (value) => value - item.resourceCost);
                PlayerManager.Get().UpdatePlayerDataValue(player.userId, t === "HealthItem" ? "unlockedHealthItems" : "unlockedWeapons", (value) => {
                    value.push(name);
                    return value;
                });
                PlayerActions.GetPlayer(player).Fire("BuyItem");
            }
        });
        this.teleport.server.OnClientEvent((player, destination) => {
            if (destination === "home") {
                PlotManager.Get().GetPlayerPlot(player)?.TeleportOwner();
            } else if (destination === "store") {
                player.character?.Teleport(new Vector3(-43, 11, 0));
            }
        });
        this.pickBlock.server.SetCallback((player: Player, id: number) => {
            const block = PlotManager.Get().GetPlayerPlot(player)?.blocks.find((block) => block.GetComponent<NetworkIdentity>()?.netId === id);
            return block?.name;
        });
    }

    @Server()
    private UseActionServer(player: Player, slot: ToolbarSlotType): boolean {
        if (slot === ToolbarSlotType.HealthItem) return this.UseHealthItemServer(player);
        if (slot === ToolbarSlotType.Weapon) return this.UseWeaponServer(player);
        return false;
    }

    @Client()
    private UseWeaponClient(): void {
        const weaponItemName = PlayerManager.Get().GetPlayerDataValue(Game.localPlayer.userId, "equippedWeaponItem");
        const weaponItem = WeaponItems.find(item => item.name === weaponItemName);
        if (!weaponItem) return;
        if (!this.SetActionTimeout(weaponItem.swingSpeed, ToolbarSlotType.Weapon, Game.localPlayer)) return;
        const success = this.useAction.client.FireServer(ToolbarSlotType.Weapon);
    }

    @Server()
    private UseWeaponServer(player: Player): boolean {
        const weaponItemName = PlayerManager.Get().GetPlayerDataValue(player.userId, "equippedWeaponItem");
        const weaponItem = WeaponItems.find(item => item.name === weaponItemName);
        if (!weaponItem) return false;
        if (!this.SetActionTimeout(weaponItem.swingSpeed, ToolbarSlotType.Weapon, player)) return false;
        if (player.character) AnimationManager.Get().PlayCharacterAnimation(player.character?.id, Animations.SwingWeapon, CharacterAnimationLayer.OVERRIDE_4);
        task.delay(weaponItem.damageDelay, () => this.DealDamageFromWeapon(player, weaponItem));
        return true;
    }

    @Server()
    private DealDamageFromWeapon(player: Player, weaponItem: WeaponItem): void {
        const char = player.character;
        if (!char) return;
        const halfSize = new Vector3(char.transform.lossyScale.x / 2, char.transform.lossyScale.y / 2, weaponItem.range / 2);
        const posOffset = weaponItem.range / 2;
        const lookDir = char.movement.GetLookVector();
        const pos = char.movement.GetPosition().add(new Vector3(lookDir.x, 0, lookDir.z).normalized.mul(posOffset));
        const hit = Physics.OverlapBox(pos, halfSize, char.transform.rotation, LayerMask.InvertMask(GameLayer.GAMELAYER_0));
        if (!hit) return;
        let damagedBot = false;
        hit.forEach((collider) => {
            const resource = collider.gameObject.GetAirshipComponent<ResourceSpawner>();
            if (resource) resource.Hit(player, weaponItem);
            const botChar = Airship.Characters.FindByCollider(collider);
            if (botChar) {
                if (BotSpawner.HitBot(player, botChar, weaponItem)) damagedBot = true;
            }
        });
        if (damagedBot) SoundManager.Get().PlayAudio("SwordSlash", SoundType.Interaction, char.movement.GetPosition());
        return;
    }

    @Client()
    private UseHealthItemClient(): void {
        const healthItemName = PlayerManager.Get().GetPlayerDataValue(Game.localPlayer.userId, "equippedHealthItem");
        const healthItem = HealthItems.find(item => item.name === healthItemName);
        if (!healthItem) return;
        if (!this.SetActionTimeout(healthItem.useSpeed, ToolbarSlotType.HealthItem, Game.localPlayer)) return Msg.SendLocal("Cannot Heal: Not ready yet!");
        const success = this.useAction.client.FireServer(ToolbarSlotType.HealthItem);
    }

    @Server()
    private UseHealthItemServer(player: Player): boolean {
        const healthItemName = PlayerManager.Get().GetPlayerDataValue(player.userId, "equippedHealthItem");
        const healthItem = HealthItems.find(item => item.name === healthItemName);
        if (!healthItem) {
            Msg.Send(player, "ERROR: Invalid health item!");
            return false;
        }
        if (!RoundManager.Get().GetPlayerRoundStats(player)?.TryHeal(healthItem.usesPerRound)) {
            Msg.Send(player, "Cannot Heal: Out of uses!");
            return false;
        }
        if (!this.SetActionTimeout(healthItem.useSpeed, ToolbarSlotType.HealthItem, player)) {
            Msg.Send(player, "Cannot Heal: Not ready yet!");
            return false;
        }
        const char = player.character;
        if (!char) return false;
        AnimationManager.Get().PlayCharacterAnimation(char.id, Animations.EatHealthItem, CharacterAnimationLayer.OVERRIDE_4);
        char.SetHealth(math.min(char.GetHealth() + healthItem.health, char.GetMaxHealth()));
        SoundManager.Get().PlayAudio("Eat", SoundType.Interaction, char.movement.GetPosition());
        PlayerActions.GetPlayer(player).Fire("Heal");
        return true;
    }

    private SetActionTimeout(time: number, key: ToolbarSlotType, player: Player): boolean {
        const timeouts = this.timeouts.get(player) ?? [];
        if (timeouts.includes(key)) return false;
        timeouts.push(key);
        this.timeouts.set(player, timeouts);
        SetTimeout(time, () => {
            let timeouts = this.timeouts.get(player);
            if (!timeouts) return;
            timeouts = timeouts.filter((k) => k !== key);
            if (timeouts.isEmpty()) this.timeouts.delete(player);
            else this.timeouts.set(player, timeouts);
            if (key === ToolbarSlotType.Weapon && this.isPrimaryDown) {
                if ($CLIENT) this.UseWeaponClient();
            }
        });
        return true;
    }
}