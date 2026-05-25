import { Game } from "@Easy/Core/Shared/Game";
import { Sector, SectorArea } from "./Plugins/Sector/SectorType";

/**A group of editor only  */
export const DebugValues = {
    Sector: {
        Area: !Game.IsEditor() ? SectorArea.PlayerZones : SectorArea.PlayerZones,
        Sector: !Game.IsEditor() ? Sector.Industria : Sector.Industria,
        CropGrowthSpeedMultiplier: !Game.IsEditor() ? 1 : 30,
    }
}