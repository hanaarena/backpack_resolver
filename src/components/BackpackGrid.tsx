import type { ReactElement } from "react";

interface BackpackGridProps {
  width: number;
  height: number;
  layout?: BackpackLayoutItem[];
  itemsData?: Item[];
}

export default function BackpackGrid({ width, height }: BackpackGridProps) {
  const gridCells: ReactElement[] = [];

  return (
    <div
      className="grid gap-px bg-gray-300 p-px rounded-md overflow-hidden"
      style={{
        gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${height}, minmax(0, 1fr))`,
      }}
    >
      {gridCells}
    </div>
  );
}
