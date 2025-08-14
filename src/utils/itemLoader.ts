import itemsData from '@/data/items.json';

export const getAllItems = (): Item[] => {
    return itemsData;
};

export const getItemById = (gid: number): Item | undefined => {
    return itemsData.find(item => item.gid === gid);
};
