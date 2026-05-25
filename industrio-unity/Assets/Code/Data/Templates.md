# Templates

## MiscData.txt
Misc data for this game that doesn't fit elsewhere

### Variables

- `__items__`: The number of items in the build (number)
- `__blocks__`: The number of blocks in the build (number)
- `__benches__`: the number of crafting benches in the build (number)
- `__tips__`: The content of a string list including tips for the player

## GameInfo.txt
Information for this game

### Variables

- `__name__`: The name of the game (Industrio)
- `__majorV__`: The major version of the game
- `__minorV__`: The minor version of the game
- `__hotfixV__`: The hotfix version of the game
- `__buildV__`: The data build version
- `__developId__`: The game id for the testing airship game
- `__releaseId__`: The game id for the live airship game

## Item.txt
Creates a item data class

### Variables

- `__systemName__`: The internal variable name for this item
- `__id__`: The unique item id
- `__name__`: The display name of the item
- `__description__`: The description of the item
- `__tooltip__`: The item tooltip (shown on hover)
- `__tags__`: The tags applied to this item (used for internal functions)

## Items.txt
Creates a list of all item data classes

### Variables

- `__CONTENT__`: The group of filled Item.txt templates
- `__ALL__`: All item classes in a union type

## Block.txt
Creates a block data class

### Variables

- `__systemName__`: The internal variable name for this blocks item
- `__id__`: The unique item id linked to this block
- `__name__`: The display name of the block
- `__description__`: The description of the block
- `__health__`: The max health of this block
- `__tools__`: The effective tool types for breaking this block

## Blocks.txt
Creates a list of all block data classes

### Variables

- `__CONTENT__`: The group of filled Block.txt templates
- `__ALL__`: All block classes in a union type

## RecipeList.txt
Creates recipe data for a given bench

### Variables

- `__systemName__`: The system name of this benches item
- `__id__`: The id of this benches item
- `__LIST__`: A list of all recipes this bench has

## RecipeLists.txt
Creates a list of all bench recipe data

### Variables

- `__CONTENT__`: The group of filled RecipeList.txt templates
- `__ALL__`: All recipe list classes in a union type