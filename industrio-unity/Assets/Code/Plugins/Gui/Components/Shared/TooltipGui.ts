@AirshipComponentMenu("Industrio/Gui/Shared/Tooltip Gui")
export default class TooltipGui extends AirshipBehaviour {
    public contentText: TMP_Text;
    public titleText: TMP_Text;
    @NonSerialized()
    public sizePerLine: number;

    @Client()
    public Initialize(title: string, text: string): void {
        this.titleText.text = title;
        if (text === "") {
            Destroy(this.contentText.gameObject);
            this.gameObject.transform.localScale = this.contentText.gameObject.transform.localScale.sub(new Vector3(0, this.sizePerLine, 0));
            return;
        }
        this.contentText.text = text;
    }
}