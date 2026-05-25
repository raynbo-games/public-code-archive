import { Game } from "@Easy/Core/Shared/Game";

/**Version information for the game */
export namespace GameInfo {
    /**The name of the game here just in case i ever need to change it (skyblock cough cough) */
    export const Name: string = `Industrio`;
    /**The major version of the game (super large updates) */
    export const MajorVersion: number = 0;
    /**The minor version of the major version (each content update) */
    export const MinorVersion: number = 0;
    /**The hotfix number of the minor version */
    export const HotfixVersion: number = 0;
    /**The data build version */
    export const BuildVersion: number = 166;
    /**The branch this is live on */
    export const Branch = Game.IsEditor() ? `editor` : `develop`;
    /**The full version text for the game including the name*/
    export const NamedVersionText: string = `${Name} v${MajorVersion}.${MinorVersion}.${HotfixVersion}:${BuildVersion} (${Branch})`;
    /**The full version text for the game */
    export const VersionText: string = `v${MajorVersion}.${MinorVersion}.${HotfixVersion}:${BuildVersion} (${Branch})`;
}