type Item = {
  id: string;
  w: number; // width in grid cells
  h: number; // height in grid cells
  value: number; // score / value
  rotatable?: boolean; // whether w/h can be swapped
};

type Bag = {
  id: string;
  w: number; // bag grid width
  h: number; // bag grid height
};

type Placement = {
  itemId: string;
  bagId: string;
  x: number; // left-top x
  y: number; // left-top y
  w: number;
  h: number;
  rotated: boolean;
};

type SolveResult = {
  placements: Placement[];
  score: number;
  stats?: {
    triedStates?: number;
    durationMs?: number;
    algorithm?: string;
  };
};

type SolverOptions = {
  algorithm?: 'exact' | 'greedy' | 'annealing';
  timeLimitMs?: number; // cap for exact / annealing
  seed?: number; // not used now, placeholder
  annealing?: {
    iterations?: number;
    startTemp?: number;
    endTemp?: number;
  };
};

function makeEmptyGrid(w: number, h: number): Uint8Array {
  return new Uint8Array(w * h); // 0 empty, 1 occupied
}

function canPlaceOnGrid(
  grid: Uint8Array,
  gw: number,
  gh: number,
  x: number,
  y: number,
  iw: number,
  ih: number
) {
  if (x < 0 || y < 0 || x + iw > gw || y + ih > gh) return false;
  for (let yy = 0; yy < ih; yy++) {
    const base = (y + yy) * gw + x;
    for (let xx = 0; xx < iw; xx++) {
      if (grid[base + xx]) return false;
    }
  }
  return true;
}

function placeOnGrid(
  grid: Uint8Array,
  gw: number,
  gh: number,
  x: number,
  y: number,
  iw: number,
  ih: number,
  val = 1
) {
  for (let yy = 0; yy < ih; yy++) {
    const base = (y + yy) * gw + x;
    for (let xx = 0; xx < iw; xx++) {
      grid[base + xx] = val;
    }
  }
}

function gridClone(g: Uint8Array) {
  return new Uint8Array(g);
}

/**
 * Greedy first-fit solver.
 * Place items sorted by density (value / area) into first bag/position found.
 */
export function solveGreedy(
  items: Item[],
  bags: Bag[],
  options?: Partial<SolverOptions>
): SolveResult {
  const start = Date.now();
  // Preprocess: ignore items with area 0 or bigger than any bag entirely
  const maxBagW = Math.max(...bags.map((b) => b.w));
  const maxBagH = Math.max(...bags.map((b) => b.h));
  const filtered = items.filter(
    (it) =>
      it.w > 0 &&
      it.h > 0 &&
      ((it.w <= maxBagW && it.h <= maxBagH) ||
        (it.rotatable && it.h <= maxBagW && it.w <= maxBagH))
  );
  // Sort by density (value / area) desc, tie-break by value desc
  const sorted = filtered.slice().sort((a, b) => {
    const da = a.value / (a.w * a.h),
      db = b.value / (b.w * b.h);
    if (db !== da) return db - da;
    return b.value - a.value;
  });

  const grids = bags.map((b) => makeEmptyGrid(b.w, b.h));
  const placements: Placement[] = [];
  let score = 0;

  for (const it of sorted) {
    let placed = false;
    const rotations = it.rotatable
      ? [
          [it.w, it.h, false],
          [it.h, it.w, true],
        ]
      : [[it.w, it.h, false]];
    for (let bi = 0; bi < bags.length && !placed; bi++) {
      const bag = bags[bi];
      const grid = grids[bi];
      for (const [iw, ih, rotated] of rotations) {
        // scan positions top-left -> bottom-right
        for (let y = 0; y <= bag.h - Number(ih); y++) {
          for (let x = 0; x <= bag.w - Number(iw); x++) {
            if (
              canPlaceOnGrid(grid, bag.w, bag.h, x, y, Number(iw), Number(ih))
            ) {
              placeOnGrid(grid, bag.w, bag.h, x, y, Number(iw), Number(ih), 1);
              placements.push({
                itemId: it.id,
                bagId: bag.id,
                x,
                y,
                w: Number(iw),
                h: Number(ih),
                rotated: Boolean(rotated),
              });
              score += it.value;
              placed = true;
              break;
            }
          }
          if (placed) break;
        }
        if (placed) break;
      }
    }
  }

  return {
    placements,
    score,
    stats: { durationMs: Date.now() - start, algorithm: "greedy" },
  };
}

/**
 * Exact solver using DFS branch-and-bound with upper-bound pruning.
 * Note: exponential; suitable for small N (<= ~12-14 depending on branching).
 */
export function solveExact(
  items: Item[],
  bags: Bag[],
  options?: Partial<SolverOptions>
): SolveResult {
  const start = Date.now();
  const timeLimitMs = options?.timeLimitMs ?? 2000;
  const endTime = start + timeLimitMs;

  // Filter impossible items (area zero) but keep others; pre-sort by value desc for better pruning
  const itemsFiltered = items.filter((it) => it.w > 0 && it.h > 0);
  const itemsSorted = itemsFiltered.slice().sort((a, b) => b.value - a.value);

  // Prepare grids
  const bagGrids = bags.map((b) => makeEmptyGrid(b.w, b.h));
  const placementsBest: Placement[] = [];
  let bestScore = 0;
  let triedStates = 0;

  // precompute remaining value suffix for upper bound
  const values = itemsSorted.map((it) => it.value);
  const suffixSum: number[] = new Array(values.length + 1).fill(0);
  for (let i = values.length - 1; i >= 0; i--)
    suffixSum[i] = suffixSum[i + 1] + values[i];

  function dfs(index: number, curScore: number, curPlacements: Placement[]) {
    triedStates++;
    if (Date.now() > endTime) return; // time cutoff
    // upper bound pruning
    const potentialMax = curScore + (suffixSum[index] ?? 0);
    if (potentialMax <= bestScore) return;

    if (index >= itemsSorted.length) {
      if (curScore > bestScore) {
        bestScore = curScore;
        placementsBest.length = 0;
        placementsBest.push(...curPlacements);
      }
      return;
    }
    const it = itemsSorted[index];
    // Option 1: skip item
    dfs(index + 1, curScore, curPlacements);
    if (Date.now() > endTime) return;

    // Option 2: try to place into any bag at any valid position (and rotations)
    const rotations = it.rotatable
      ? [
          [it.w, it.h, false],
          [it.h, it.w, true],
        ]
      : [[it.w, it.h, false]];
    for (let bi = 0; bi < bags.length; bi++) {
      const bag = bags[bi];
      const grid = bagGrids[bi];
      for (const [iw, ih, rotated] of rotations) {
        if (Number(iw) > bag.w || Number(ih) > bag.h) continue;
        // try all positions
        for (let y = 0; y <= bag.h - Number(ih); y++) {
          for (let x = 0; x <= bag.w - Number(iw); x++) {
            if (
              canPlaceOnGrid(grid, bag.w, bag.h, x, y, Number(iw), Number(ih))
            ) {
              // place
              placeOnGrid(grid, bag.w, bag.h, x, y, Number(iw), Number(ih), 1);
              curPlacements.push({
                itemId: it.id,
                bagId: bag.id,
                x,
                y,
                w: Number(iw),
                h: Number(ih),
                rotated: Boolean(rotated),
              });
              dfs(index + 1, curScore + it.value, curPlacements);
              // backtrack
              curPlacements.pop();
              placeOnGrid(grid, bag.w, bag.h, x, y, Number(iw), Number(ih), 0);
              if (Date.now() > endTime) return;
            }
          }
        }
      }
    }
  }

  dfs(0, 0, []);
  return {
    placements: placementsBest,
    score: bestScore,
    stats: { triedStates, durationMs: Date.now() - start, algorithm: "exact" },
  };
}

/**
 * Simulated annealing local search.
 * Start from greedy solution, then try random mutations (move, swap, remove/add).
 */
export function solveAnnealing(
  items: Item[],
  bags: Bag[],
  options?: Partial<SolverOptions>
): SolveResult {
  const start = Date.now();
  const timeLimitMs = options?.timeLimitMs ?? 2000;
  const endTime = start + timeLimitMs;

  const ann = options?.annealing ?? {};
  const iterations = ann.iterations ?? 2000;
  const startTemp = ann.startTemp ?? 1.0;
  const endTemp = ann.endTemp ?? 0.001;

  // Prepare helper to evaluate placements and grids
  type State = {
    placements: Placement[];
    grids: Uint8Array[]; // per-bag grid
    score: number;
  };

  function buildStateFromPlacements(placements: Placement[]) {
    const grids = bags.map((b) => makeEmptyGrid(b.w, b.h));
    let score = 0;
    for (const p of placements) {
      const bi = bags.findIndex((b) => b.id === p.bagId);
      if (bi < 0) continue;
      placeOnGrid(grids[bi], bags[bi].w, bags[bi].h, p.x, p.y, p.w, p.h, 1);
      const it = items.find((it) => it.id === p.itemId);
      if (it) score += it.value;
    }
    return { placements: placements.slice(), grids, score };
  }

  // start with greedy solution
  const greedy = solveGreedy(items, bags, options);
  let state = buildStateFromPlacements(greedy.placements);
  const best = { placements: state.placements.slice(), score: state.score };

  // helper: attempt to place item into state (returns true if placed)
  function attemptPlaceItem(
    st: State,
    it: Item,
    bagIndex: number,
    x: number,
    y: number,
    iw: number,
    ih: number
  ): boolean {
    const bag = bags[bagIndex];
    if (!canPlaceOnGrid(st.grids[bagIndex], bag.w, bag.h, x, y, iw, ih))
      return false;
    st.placements.push({
      itemId: it.id,
      bagId: bag.id,
      x,
      y,
      w: iw,
      h: ih,
      rotated: it.w !== iw || it.h !== ih,
    });
    placeOnGrid(st.grids[bagIndex], bag.w, bag.h, x, y, iw, ih, 1);
    st.score += it.value;
    return true;
  }

  // helper: remove placement by index
  function removePlacement(st: State, idx: number) {
    const p = st.placements[idx];
    const bi = bags.findIndex((b) => b.id === p.bagId);
    if (bi < 0) return;
    placeOnGrid(st.grids[bi], bags[bi].w, bags[bi].h, p.x, p.y, p.w, p.h, 0);
    const it = items.find((it) => it.id === p.itemId);
    if (it) st.score -= it.value;
    st.placements.splice(idx, 1);
  }

  const randInt = (n: number) => Math.floor(Math.random() * n);

  for (let iter = 0; iter < iterations && Date.now() <= endTime; iter++) {
    const t = iter / Math.max(1, iterations - 1);
    const temp = startTemp * (1 - t) + endTemp * t; // linear schedule

    // choose random mutation type
    const moveType = Math.random();
    const newState: State = {
      placements: state.placements.slice(),
      grids: state.grids.map(gridClone),
      score: state.score,
    };

    if (moveType < 0.4 && newState.placements.length > 0) {
      // remove a random placed item
      const idx = randInt(newState.placements.length);
      removePlacement(newState, idx);
    } else if (moveType < 0.8) {
      // try to add a random unplaced item
      const placedIds = new Set(newState.placements.map((p) => p.itemId));
      const candidates = items.filter(
        (it) => !placedIds.has(it.id) && it.w > 0 && it.h > 0
      );
      if (candidates.length > 0) {
        const it = candidates[randInt(candidates.length)];
        const rotations = it.rotatable
          ? [
              [it.w, it.h],
              [it.h, it.w],
            ]
          : [[it.w, it.h]];
        // try random bag/positions attempts
        let added = false;
        for (let attempt = 0; attempt < 20 && !added; attempt++) {
          const bi = randInt(bags.length);
          const bag = bags[bi];
          const [iw, ih] = rotations[randInt(rotations.length)];
          if (iw > bag.w || ih > bag.h) continue;
          const x = randInt(bag.w - iw + 1);
          const y = randInt(bag.h - ih + 1);
          added = attemptPlaceItem(newState, it, bi, x, y, iw, ih);
        }
      }
    } else {
      // try to move a placed item to another location / bag
      if (newState.placements.length > 0) {
        const idx = randInt(newState.placements.length);
        const p = newState.placements[idx];
        const it = items.find((it) => it.id === p.itemId)!;
        // remove it first
        removePlacement(newState, idx);
        // attempt to re-place somewhere else (up to N tries)
        let rePlaced = false;
        for (let attempt = 0; attempt < 30 && !rePlaced; attempt++) {
          const bi = randInt(bags.length);
          const bag = bags[bi];
          const rotations = it.rotatable
            ? [
                [it.w, it.h],
                [it.h, it.w],
              ]
            : [[it.w, it.h]];
          const [iw, ih] = rotations[randInt(rotations.length)];
          if (iw > bag.w || ih > bag.h) continue;
          const x = randInt(bag.w - iw + 1);
          const y = randInt(bag.h - ih + 1);
          rePlaced = attemptPlaceItem(newState, it, bi, x, y, iw, ih);
        }
        // if failed to re-place, it's fine (we effectively removed it)
      }
    }

    const delta = newState.score - state.score;
    if (delta >= 0) {
      state = newState;
      if (state.score > best.score) {
        best.placements = state.placements.slice();
        best.score = state.score;
      }
    } else {
      const acceptProb = Math.exp(delta / Math.max(1e-9, temp));
      if (Math.random() < acceptProb) {
        state = newState;
      }
    }
  }

  return {
    placements: best.placements,
    score: best.score,
    stats: { durationMs: Date.now() - start, algorithm: "annealing" },
  };
}

/**
 * Main unified solve function.
 */
export function solve(
  items: Item[],
  bags: Bag[],
  options?: SolverOptions
): SolveResult {
  const alg = options?.algorithm ?? "greedy";
  if (alg === "greedy") return solveGreedy(items, bags, options);
  if (alg === "exact") return solveExact(items, bags, options);
  return solveAnnealing(items, bags, options);
}
