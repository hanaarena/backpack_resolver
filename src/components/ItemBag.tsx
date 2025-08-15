/** @jsxImportSource @emotion/react */

import { css } from "@emotion/react";

const getBagStyles = (widthCount: number, heightCount: number) => css`
  width: calc(${widthCount} * var(--cell-size, 50px));
  height: calc(${heightCount} * var(--cell-size, 50px));
`;

export default function ItemBag({ name, shape }: Item) {
  console.warn("kekek shape", shape);
  const bagStyles = getBagStyles(shape[0].length, shape.length);

  return (
    <div className="item-bag-container" css={bagStyles}>
      <img
        src={`//awerc.github.io/bpb-cdn/i/${name.replaceAll(/\s+/g, "")}.webp`}
        alt={name}
      />
    </div>
  );
}
