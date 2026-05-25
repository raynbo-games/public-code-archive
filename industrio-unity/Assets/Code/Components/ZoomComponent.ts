import { Airship } from "@Easy/Core/Shared/Airship";
import { FixedCameraMode } from "@Easy/Core/Shared/Camera/DefaultCameraModes/FixedCameraMode";
import { Binding } from "@Easy/Core/Shared/Input/Binding";
import { Mouse } from "@Easy/Core/Shared/UserInput";
import { Bin } from "@Easy/Core/Shared/Util/Bin";
import PluginManager from "Code/PluginManager/PluginManager";
import EventPlugin from "Code/Plugins/Event/EventPlugin";

@AirshipComponentMenu("Industrio/Components/ZoomComponent")
export default class ZoomComponent extends AirshipBehaviour {
	@Header("Local Inputs")
	public useScrollWheel = true;
	public useArrowKeys = true;

	@Header("Camera Variables")
	public zoomChangeDelta = 8;
	public minZoom = 2;
	public maxZoom = 6;
	public minHeight = 1.5;
	public maxHeight = 3;

	private bin = new Bin();
	private targetZoom = 0;
	private currentZoom = 0;
	private zoomSetTime = 0;
	private currentZoomDir = 0;
	private cameraMode: FixedCameraMode;

	protected Start(): void {
		this.bin.Add(Airship.Characters.ObserveCharacters((character)=>{
			character.WaitForInit();
			if (character.IsLocalCharacter()) {
				this.Init();
			}
		}));
	}

	protected OnDestroy(): void {
		this.bin.Clean();
	}

	private Init(){
		const events = PluginManager.Get().GetOrCreatePlugin(EventPlugin);;
		this.bin.Clean();
		let cam = Airship.Camera.cameraRig?.mainCamera;
		let cameraMode = Airship.Camera.GetMode() as FixedCameraMode;

		if(!cam || !cameraMode) {
			print("CameraZoom not supported with this local character");
			return;
		}

		//Init variables
		this.cameraMode = cameraMode;
		this.currentZoom = cameraMode.GetZOffset();
		this.targetZoom = this.currentZoom;

		//Setup input actions
		if(this.useScrollWheel) {
			Mouse.onScrolled.Connect((event)=>{
				if (!events.GetInputEnabled()) return;
				this.currentZoomDir = math.clamp(event.delta, -1,1);
			})
		}

		if(this.useArrowKeys) {
			Airship.Input.CreateAction("ZoomIn", Binding.Key(Key.UpArrow));
			Airship.Input.CreateAction("ZoomOut", Binding.Key(Key.DownArrow));

			this.bin.Add(Airship.Input.OnDown("ZoomIn").Connect(()=>{
				if (!events.GetInputEnabled()) return;
				this.zoomSetTime = Time.time;
				this.currentZoomDir = 1;
			}))

			this.bin.Add(Airship.Input.OnDown("ZoomOut").Connect(()=>{
				if (!events.GetInputEnabled()) return;
				this.zoomSetTime = Time.time;
				this.currentZoomDir = -1;
			}))


			this.bin.Add(Airship.Input.OnUp("ZoomIn").Connect(()=>{
				if (!events.GetInputEnabled()) return;
				this.currentZoomDir = 0;
			}))

			this.bin.Add(Airship.Input.OnUp("ZoomOut").Connect(()=>{
				if (!events.GetInputEnabled()) return;
				this.currentZoomDir = 0;
			}))
		}
	}

	protected Update(dt: number): void {
		//Control camera zooming
		if(this.currentZoom !== this.targetZoom) {
			this.currentZoom = math.lerpClamped(this.currentZoom, this.targetZoom, Time.time - this.zoomSetTime);
			const zoomDelta = (this.currentZoom - this.minZoom) / (this.maxZoom - this.minZoom); 

			if (this.cameraMode) {
				this.cameraMode.SetZOffset(this.currentZoom);
				this.cameraMode.SetYOffset(math.lerp(this.minHeight, this.maxHeight, zoomDelta));
			}
		}

		if(this.currentZoomDir > 0) {
			this.ModifyZoom(-this.zoomChangeDelta * dt);
		}
		if(this.currentZoomDir < 0) {
			this.ModifyZoom(this.zoomChangeDelta * dt);
		}
	}

	private ModifyZoom(delta: number) {	
		this.targetZoom = math.clamp(this.targetZoom+delta, this.minZoom, this.maxZoom);
	}
}