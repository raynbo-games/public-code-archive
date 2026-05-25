# Next Update TODO

## v0.0.0

### Industria Player Zone
Building system that:
 - ~~Allows easy placing of blocks with rotation and used colliders to detect if its placeable~~
 - Has a neat interface and ability to place blocks on the edges of blocks
 - ~~Has a neat mining damage indicator~~
Crafting system that:
 - ~~Allows for crafting of items~~
 - ~~Allows players to query items by name, craftable, and item tags~~
Blocks event system:
 - ~~Allows for linking blocks to events such as block placed above or onUnload~~
 - ~~Allows for the system to be integrated with the current item definition system~~
Visiting & auth system:
 - ~~Allows players to create a join code of 6 characters and specify a ttl (with min/max)~~
 - ~~Allows players to join said code~~
 - ~~Allows players to join a friend without code (unless the player is not authorized)~~
 - Create a menu to manage player authorization and default friend authorization and join codes/friends

### Industria Hub Zone
Ability to buy and sell resources with NPCs including: Wheat Seeds (buy/sell), Wheat (sell), Bread (sell), Stone (sell), Iron Ingot (sell), Oak Wood (sell), Dirt (buy)
Ability to mine ore including: Stone, Iron Ore, Coal
 - Iron ore will be guarded by blobs
Ability to fight blobs:
 - Blobs will be an slime like NPC that will jump on top of a player and cause damage
 - When a blob kills a player the player character (as a clone) will be put inside of the blob until it is killed
 - When the blob is killed it will drop all the bodies and pop
 - blobs should be in the second island in the industria hub where the iron ore spawns
 - blobs should drop Goop and a potential Damaged Machine Part that can be cleaned in a Repair Station

### Blocks
Starter Workbench
 - ~~The initial crafting station in the game that is used for the most essential recipes to learn the basic functions of the game to not overwhelm new players including: Wood Axe, Wood Pickaxe, Wood Shovel, Wood Multi-tool and wood sword~~

Workbench
 - Contains all non tool crafting recipes in the game (for now)

Anvil
 - Contains all tool crafting recipes in the game (for now)

Repair Station:
 - Used to repair Damaged Machine Parts into a random machine part from a table with better odds of rare items with the higher tier of repair station

Basic Industry:
 - Smelter (metal type ore = metal type ingot) [Requires fuel]
 - Crusher (metal type ore = metal type crushed ore) (metal type crushed ore = metal type dust) (pure metal type crushed ore = pure metal type dust) [Requires fuel]
 - Ore Washer (metal type crushed ore = pure clean metal type crushed ore) [Requires water]
 - Melter (pure metal type dust = molten metal type) [Requires fuel]
 - Caster (molten metal type = metal type [item based on cast]) [Requires cast]
 - Wood Pipes (no hot/acidic liquids) (throughput based on size)
 - Metal Pipes (can handle hot liquids) (throughput based on size)
 - Conveyors (throughput based on tier)

Basics:
 - ~~Oak Wood~~
 - ~~Oak Plank~~
 - ~~Oak Plank Stairs~~
 - ~~Oak Plank Slab~~
 - ~~Stone~~
 - ~~Dirt~~
 - ~~Gravel~~
 - ~~Sand~~
 - ~~Glass~~
 - ~~Oak Sapling~~

 Added:
  - Anvil
  - BasicWorkbench
  - Campfire
  - ConveyorLeft
  - ConveyorMerger
  - Conveyor
  - ConveyorRampDown
  - ConveyorRampUp
  - ConveyorRandomizer
  - ConveyorRight
  - ConveyorSplitter
  - ConveyorSplitterFiltered
  - Furnace
  - IndustrialWorkbench
  - Smelter
  - Workbench