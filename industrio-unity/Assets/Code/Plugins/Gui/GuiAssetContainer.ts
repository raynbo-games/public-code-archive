@CreateAssetMenu("Industrio/Gui Asset Container")
export default class GuiAssetContainer extends AirshipScriptableObject {
    public LoadingGui: GameObject;
    public CoreGui: GameObject;
    public InventoryGui: GameObject;
    public CraftingGui: GameObject;
    public Toolbar: GameObject;
    public ItemSlotGui: GameObject;
    public CraftingItemGui: GameObject;
    public InventoryItemSlotGui: GameObject;
    public BlockGui: GameObject;
    public ToolTip: GameObject;
    public EmptyTexture: Texture2D;
    public MissingItemTexture: Texture2D;
}