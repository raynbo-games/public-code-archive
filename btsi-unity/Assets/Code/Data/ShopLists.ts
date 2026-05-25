import { HealthItems } from "./HealthItems";
import { WeaponItems } from "./WeaponItems";

export enum ShopType {
    Weapon = "Weapon Shop",
    HealthItem = "Health Item Shop",
}

export const WeaponShopItems = WeaponItems.map((i) => i.name);
export const HealthItemShopItems = HealthItems.map((i) => i.name);