export function GetVector3Hash(value: Vector3): string {
    let h = 5381;
    h = ((h << 5) + h) + (value.x | 0);
    h = ((h << 5) + h) + (value.y | 0);
    h = ((h << 5) + h) + (value.z | 0);
    return `${h >>> 0}`;
}