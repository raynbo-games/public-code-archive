import { AuthLevel } from "../AuthLevel";
import { PlayerQuestData, QuestData } from "../PlayerActionManager/QuestManager";
import PlayerData from "./PlayerData";
import PlotData from "../Plot/PlotData";
import SaveDataSet, { GlobalSaveDataKnown } from "./SaveDataSet";
import ObjectUtils from "@Easy/Core/Shared/Util/ObjectUtils";
import Plot from "Code/Plot/Plot";

export interface IPlayerSave extends GlobalSaveDataKnown {
    plotId: string,
    saves: {
        [key: string]: PlotData,
    },
    plots: {
        [key: string]: PlotData,
    },
    data: PlayerData,
    quests: PlayerQuestData,
}

const DefaultPlayerSave: IPlayerSave = {
    version: 0,
    plotId: "0",
    saves: {
        "0": new PlotData(),
        "1": new PlotData(),
        "2": new PlotData(),
        "3": new PlotData(),
    },
    plots: {
        "0": new PlotData(),
    },
    data: new PlayerData(),
    quests: {
        activeQuest: "tutorial",
        quests: {
            tutorial: new QuestData(0),
        },
    }
}

export const PlayerSaveUtility = new SaveDataSet<IPlayerSave>(
    "player",
    {
        0: () => DefaultPlayerSave,
        1: (save) => {
            const s = save as IPlayerSave;
            s.plots["0"].placedBlocks.forEach((block) => {
                if (block.name === "Plastic Cube") block.name = "Plastic Block";
                if (block.name === "Metal Cube") block.name = "Metal Block";
            });
            return save;
        },
        2: (save) => {
            const s = save as IPlayerSave;
            s.plots["0"].placedBlocks.forEach((block) => {
                if (block.name === "Iron Cube") block.name = "Iron Block";
            });
            return save;
        },
        3: (save) => {
            const s = save as IPlayerSave;
            s.quests = {
                activeQuest: "tutorial",
                quests: {
                    tutorial: new QuestData(0),
                },
            }
            return save;
        },
        4: (save) => {
            const s = save as IPlayerSave;
            s.data.playtime = 0;
            return save;
        },
        5: (save) => {
            const s = save as IPlayerSave;
            s.data.authLevel = AuthLevel.None;
            return save;
        },
        6: (save) => {
            const s = save as IPlayerSave;
            s.saves = {
                "0": new PlotData(),
                "1": new PlotData(),
                "2": new PlotData(),
                "3": new PlotData(),
            };
            ObjectUtils.keys(s.plots).forEach((key) => {
                s.plots[key].linkedSave = undefined;
            })
            return save;
        },
        7: (save) => {
            const s = save as IPlayerSave;
            if ($CLIENT) return s;
            ObjectUtils.keys(s.plots).forEach((key) => {
                s.plots[key] = Plot.RemovedDuplicateBlocks(s.plots[key]);
            });
            ObjectUtils.keys(s.saves).forEach((key) => {
                s.saves[key] = Plot.RemovedDuplicateBlocks(s.saves[key]);
            });
            return save;
        }
    }
);