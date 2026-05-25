export class Timer {
    private start = DateTime.now().TimestampMilliseconds;
    public Reset(): void {
        this.start = DateTime.now().TimestampMilliseconds;
    }
    public GetTime(): number {
        return DateTime.now().TimestampMilliseconds - this.start;
    }
}