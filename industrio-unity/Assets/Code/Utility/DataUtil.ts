import StringUtils from "@Easy/Core/Shared/Types/StringUtil";
import ObjectUtils from "@Easy/Core/Shared/Util/ObjectUtils";

export namespace DataUtil {
    export const StaticTemplateKeys = [
        "All",
        "IdKeys",
        "FromConstructor",
        "FromID",
        "GetID",
        "GetFromSystemName",
        "GetFromVoxel"
    ]

    export function GetAllKeys(obj: Object): string[] {
        return ObjectUtils.keys(obj).filter((key) => {
            if (StringUtils.startsWith(key, "_")) return false;
            if (StaticTemplateKeys.includes(key)) return false;
            return true;
        });
    }
}