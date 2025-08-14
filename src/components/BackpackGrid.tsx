import { type ReactElement } from "react";

interface BackpackGridProps {
  width: number;
  height: number;
  layout?: BackpackLayoutItem[];
}

export default function BackpackGrid({ width, height }: BackpackGridProps) {
  const gridCells: ReactElement[] = [];
  const occupiedCells = new Set<string>();
  const placedItemStartCells = new Map<string, Item>();

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cellKey = `${x},${y}`;
      let cellContent: ReactElement | null = null;
      let cellClasses = "relative flex items-center justify-center";

      const itemAtStart = placedItemStartCells.get(cellKey);
      if (itemAtStart) {
        const itemWidth = itemAtStart.shape[0]?.length || 1;
        const itemHeight = itemAtStart.shape.length || 1;
        cellContent = (
          <img
            src={itemAtStart.image}
            alt={itemAtStart.name}
            className="absolute top-0 left-0 object-contain"
            style={{
              width: `${itemWidth * 100}%`,
              height: `${itemHeight * 100}%`,
              zIndex: 10,
            }}
          />
        );

        cellClasses += " bg-grid-cell-color";
      } else if (occupiedCells.has(cellKey)) {
        cellClasses += " bg-grid-cell-color";
      } else {
        cellClasses += " bg-grid-cell-color";
      }

      gridCells.push(
        <div
          key={cellKey}
          className={cellClasses}
          style={{
            width: "var(--cell-size)",
            height: "var(--cell-size)",
          }}
        >
          {cellContent}
        </div>
      );
    }
  }

  return (
    <div
      className="backpack-grid-container"
      style={{
        gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${height}, minmax(0, 1fr))`,

        width: `calc(${width} * var(--cell-size) + ${
          width - 1
        } * var(--grid-gap))`,
        height: `calc(${height} * var(--cell-size) + ${
          height - 1
        } * var(--grid-gap))`,
      }}
    >
      {gridCells}
    </div>
  );
}
