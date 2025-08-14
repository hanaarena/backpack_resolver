// item property
interface Item {
  gid: number;
  name: string;
  cost: number;
  shape: number[][];
  type: string;
  rarity: string;
  effect: string;
  cd?: number | null;
  extraTypes?: string[];
  in_shop?: string;
  material?: string;
  used_in?: string;
  image?: string;
}

// item stats property
interface ItemStats {
  damage?: number;
  defense?: number;
  critChance?: number;
  critDamage?: number;
  attackSpeed?: number;
  mana?: number;
  stamina?: number;
  [key: string]: number | unknown;
}

interface BackpackLayoutItem {
  itemId: string;
  x: number;
  y: number;
}
