import ObjectUtils from "@Easy/Core/Shared/Util/ObjectUtils";
import { SectorArea } from "../SectorType";

export enum ZoneAuthActions {
    Visit,
    Build,
    Break,
    BreakResource,
    HitMob,
    Drop,
    Pickup,
}

const PlayerZoneAuth = {
    canVisit: true,
    canBuild: false,
    canBreak: false,
    canBreakResources: false,
    canHitMobs: false,
    canDrop: true,
    canPickup: false,
    expires: true,
}

const HubZoneAuth = {
    canVisit: true,
    canBuild: false,
    canBreak: false,
    canBreakResources: true,
    canHitMobs: true,
    canDrop: true,
    canPickup: true,
    expires: true,
}

export type ZoneAuth = typeof PlayerZoneAuth;

export function NewZoneAuth(area: SectorArea): ZoneAuth {
    return ObjectUtils.deepCopy(area === SectorArea.PlayerZones ? PlayerZoneAuth : HubZoneAuth);
}

export function CheckAuth(area: SectorArea, auth: ZoneAuth | undefined, action: ZoneAuthActions): boolean {
    if (!auth) auth = area === SectorArea.PlayerZones ? PlayerZoneAuth : HubZoneAuth;
    switch (action) {
        case ZoneAuthActions.Visit:
            return auth.canVisit;
        case ZoneAuthActions.Build:
            return auth.canBuild;
        case ZoneAuthActions.Break:
            return auth.canBreak;
        case ZoneAuthActions.BreakResource:
            return auth.canBreakResources;
        case ZoneAuthActions.HitMob:
            return auth.canHitMobs;
        case ZoneAuthActions.Drop:
            return auth.canDrop;
        case ZoneAuthActions.Pickup:
            return auth.canPickup;
        default:
            return false;
    }
}

export function ChangeAuth(area: SectorArea, auth: ZoneAuth | undefined, action: ZoneAuthActions, value: boolean): ZoneAuth {
    if (!auth) auth = NewZoneAuth(area);
    if (area !== SectorArea.PlayerZones) return auth;

    switch (action) {
        case ZoneAuthActions.Visit:
            auth.canVisit = value;
            break;
        case ZoneAuthActions.Build:
            auth.canBuild = value;
            break;
        case ZoneAuthActions.Break:
            auth.canBreak = value;
            break;
        case ZoneAuthActions.BreakResource:
            auth.canBreakResources = value;
        case ZoneAuthActions.HitMob:
            auth.canHitMobs = value;
        case ZoneAuthActions.Drop:
            auth.canDrop = value;
            break;
        case ZoneAuthActions.Pickup:
            auth.canPickup = value;
        default:
            break;
    }
    return auth;
}