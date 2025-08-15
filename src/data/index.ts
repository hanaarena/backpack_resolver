import itemsData from "./items.json";

const gidMap = {} as Record<number, Item>;

itemsData.forEach((i) => {
  gidMap[i.gid] = i;
});

/**
 * get item by gid
 * @param gid {number} - item gid
 * @returns {Item}
 */
export function getItemByGid(gid: number): Item | null {
  const r = gidMap[gid] || null;

  if (r) {
    return r;
  }

  return r;
}
