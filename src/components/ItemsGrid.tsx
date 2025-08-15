import { BackpackItemMap } from "@/utils/const";
import ItemBag from "./ItemBag";
import { getItemByGid } from "@/data";

export default function ItemsGrid() {
  return (
    <div className="container-items-grid flex">
      {Object.entries(BackpackItemMap).map(([, gid]) => {
        const r = getItemByGid(gid);

        if (r) {
          return <ItemBag key={gid} {...r} />;
        }
      })}
    </div>
  );
}
