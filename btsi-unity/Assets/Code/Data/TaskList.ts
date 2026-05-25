export const TutorialTaskList: PlayerTask[] = [
    {
        title: "Welcome",
        description: `Welcome to BTSI please read this quick tutorial on how to play

You can disable this popup in settings`,
    },
    {
        title: "Gathering Resources",
        description: `Hit rocks and trees to get resources`,
    },
    {
        title: "Finding Home",
        description: `Hit the home button to teleport home`,
    },
    {
        title: "Building",
        description: `To build open build mode and then open the menu to select a block`,
    },
    {
        title: "Healing",
        description: `You can heal by eating your health item (slot 2)`,
    },
    {
        title: "Gems",
        description: `Obtain gems by surviving disasters`,
    },
    {
        title: "Items",
        description: `You can teleport to the stores using the store button`,
    },
    {
        title: "Controls",
        description: `Default controls (configure them in settings):
Unlock Mouse: Left Alt
Activate: left mouse / tap
Toggle Build Mode: B
Weapon (Normal mode only) / Open Build Menu (build mode only): 1
Health Item (Normal mode only) / Delete (build mode only): 2`,
    },
    {
        title: "Have Fun",
        description: `That sums it up for now have a fun time and try to survive! if you ever want to see this again just hit the book icon`,
    },
]

export type PlayerTask = {
    title: string;
    description: string;
    iconPath?: string;
    func?: () => void;
}