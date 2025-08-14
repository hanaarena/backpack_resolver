# Items property description

## JSON data structure

```json
[
  {
    "accuracy": 70,
    "cd": 2.5,
    "cost": 1,
    "damage": [2, 4],
    "effect": "Can only be thrown once per battle. $l[On hit:] Destroy 4 <Block>.",
    "extraTypes": ["Nature"],
    "gid": 0,
    "in_shop": "Yes",
    "material": "Stone",
    "name": "Stone",
    "rarity": "Common",
    "shape": [[1]],
    "stamina": 0,
    "tags": "Stone",
    "type": "Ranged Weapon",
    "used_in": "Stone Golem, Strong Stone Skin Potion"
  },
  // ... and many more items
]
```

*   **`accuracy`**: hit rate
*   **`cd`**: cooldown time in second
*   **`cost`**: cost coins
*   **`damage`**: damage range (e.g.: `[2, 4]`)
*   **`effect`**: dynamic effect placeholder
    *   `$l[...]`: maybe a `list`
    *   `$h[...]`: maybe `highlight`
    *   `$g[...]`: maybe `gem` effect
    *   `$m[...]`: maybe `magic`
    *   `$red[...]`: maybe `negative effects`
    *   `<Block>`, `<Mana>`, `<Heat>`, `<Cold>`, `<Poison>`, `<Vampirism>`, `<Spikes>`, `<Empower>`, `<Luck>`, `<Regeneration>`, `<Blind>`, `<Fatigue>`, `<Gold>`, `<Effect>`, `<Melee>`, `<Ranged>`: item various status, resource or damage types
    *   `<Star>`, `<Diamond>`, `<Tertiary>`: maybe the item's rarity level or slot
    *   `[Common]`, `[Rare]`, `[Epic]`, `[Legendary]`, `[Godly]`, `[Unique]`: rarity
*   **`extraTypes`**: extra tag，e,g.: `["Nature"]`, `["Magic", "Musical"]`
*   **`gid`**: item's unique ID 
*   **`in_shop`**: buyable
*   **`material`**: material: "Stone", "Wood", "Metal", "Leather", "Glass", "Squishy", "Leaf", "Paper", "Jewelry", "Slime", "Bird", "Dragon", "Fire", "Ice", "Sand"
*   **`name`**: just name
*   **`rarity`**: "Common", "Rare", "Epic", "Legendary", "Godly", "Unique"
*   **`shape`**: The shape of the item, represent the space in a backpack
    *   `1`: exit
    *   `0`: empty
    *   `2`: slot. used for jewelry
    *   `3`: maybe special diamond Socket
    *   `4`: maybe another special diamond Socket
*   **`stamina`**: strength consumption
*   **`tags`**: e.g.: "Stone", "Staff", "Lifesteal", "Dragon"
*   **`type`**: e.g.: "Ranged Weapon", "Melee Weapon", "Shield", "Food", "Accessory", "Bag", "Gemstone", "Potion", "Helmet", "Gloves", "Shoes", "Pet", "Weapon", "Playing Card", "Chess Piece", "Spell", "Book", "Scroll", "Skill"）
*   **`used_in`**: crafted for other items
*   **`recipes`**: crafted independent (`Item1>Result` or `Item1+Item2>Result`)
*   **`sockets`**: slot count
*   **`extraShapes`**: special shapes e.g.: "Bag of Stones"
*   **`gateItem`**: prerequisites for items (in shop)
*   **`class`**: "Ranger", "Reaper", "Pyromancer", "Berserker", "Mage", "Adventurer"
*   **`adds_to_shop`**: determine what new kind of items will appear in shop
*   **`is_beta`**: whether beta
*   **`height`, `width`, `colOffset`, `rowOffset`**: maybe work with `shape` in grid layout(position or sizes)
