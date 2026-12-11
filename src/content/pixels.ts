/**
 * Original pixel-art block textures, generated from a seed so server and
 * client render the same thing. Used as CSS backgrounds and as 3D textures.
 */

export type Swatch = { base: string[]; fleck?: { color: string; chance: number } };

export const swatches = {
  moss: { base: ["#5DAA3E", "#4F9634", "#6FBF4B", "#58A23A"], fleck: { color: "#8AD65F", chance: 0.06 } },
  soil: { base: ["#7A5235", "#6B4630", "#8B5E3C", "#744D32"], fleck: { color: "#9A6B45", chance: 0.05 } },
  stone: { base: ["#6E737C", "#7D838C", "#5F646C", "#737881"], fleck: { color: "#8E949D", chance: 0.05 } },
  deep: { base: ["#3A3D45", "#33363D", "#2C2F35", "#363940"], fleck: { color: "#4A4E57", chance: 0.05 } },
  bedrock: { base: ["#1C1D21", "#232428", "#151619", "#202125"], fleck: { color: "#2E3036", chance: 0.08 } },
  wood: { base: ["#9C6B3F", "#8A5C34", "#A97848"], fleck: { color: "#6E4826", chance: 0.08 } },
  bark: { base: ["#5E4128", "#6B4A2E", "#523822"], fleck: { color: "#7A573A", chance: 0.06 } },
  leaf: { base: ["#3E8E3A", "#347C31", "#4CA246", "#2F702C"], fleck: { color: "#6CC064", chance: 0.07 } },
  sand: { base: ["#E3C987", "#D8BC78", "#EBD497"], fleck: { color: "#C9AA62", chance: 0.06 } },
  water: { base: ["#3A7BD5", "#346FC2", "#4A8BE0"], fleck: { color: "#7FB3F0", chance: 0.05 } },
  gold: { base: ["#6E737C", "#7D838C", "#5F646C"], fleck: { color: "#F2C94C", chance: 0.16 } },
  gem: { base: ["#3A3D45", "#33363D", "#2C2F35"], fleck: { color: "#4FD1C5", chance: 0.16 } },
  ember: { base: ["#3A3D45", "#33363D"], fleck: { color: "#FF8A3D", chance: 0.18 } },
  cloud: { base: ["#FFFFFF", "#F2F6FA", "#E8EEF5"] },
  plank: { base: ["#B98A55", "#A87B4A", "#C4955F", "#B0824F"], fleck: { color: "#8C643A", chance: 0.08 } },
  brick: { base: ["#A4523A", "#B05E44", "#94492F"], fleck: { color: "#D9C8B0", chance: 0.1 } },
  quartz: { base: ["#EDE8DF", "#E4DED3", "#F4F0E8"], fleck: { color: "#D6CFC2", chance: 0.06 } },
  path: { base: ["#A39884", "#958A78", "#B0A590", "#9C917E"], fleck: { color: "#7A7163", chance: 0.08 } },
  clay: { base: ["#C2553F", "#B44A36", "#CC6249"], fleck: { color: "#8E3626", chance: 0.05 } },
  glass: { base: ["#A7D8F0", "#B8E2F5"], fleck: { color: "#FFFFFF", chance: 0.1 } },
  lamp: { base: ["#FFD36B", "#FFC94A", "#FFE08F"], fleck: { color: "#FFF4C8", chance: 0.12 } },
  crystal: { base: ["#4FD1C5", "#3BBFB3", "#6FE0D6"], fleck: { color: "#C8FFF8", chance: 0.1 } },
  goldblock: { base: ["#F2C94C", "#E5B93A", "#F7D66B"], fleck: { color: "#FFF0B0", chance: 0.08 } },
  obsidian: { base: ["#2A2238", "#231C30", "#30283F"], fleck: { color: "#7B5CC0", chance: 0.08 } },
  pine: { base: ["#2E6B3A", "#285E33", "#357A42"], fleck: { color: "#4C9A5A", chance: 0.06 } },
  blossom: { base: ["#E98BB5", "#DE7AA8", "#F2A1C4"], fleck: { color: "#FFD3E6", chance: 0.08 } },
} satisfies Record<string, Swatch>;

export type SwatchName = keyof typeof swatches;

/** Small deterministic PRNG (Park–Miller). */
export function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** A 16 × 16 grid of hex colours for the swatch. */
export function pixelGrid(name: SwatchName, seed = 7, size = 16): string[][] {
  const sw: Swatch = swatches[name];
  const r = rng(seed * 101 + name.length * 13);
  const grid: string[][] = [];
  for (let y = 0; y < size; y++) {
    const row: string[] = [];
    for (let x = 0; x < size; x++) {
      let c = sw.base[Math.floor(r() * sw.base.length)];
      if (sw.fleck && r() < sw.fleck.chance) c = sw.fleck.color;
      row.push(c);
    }
    grid.push(row);
  }
  return grid;
}

const cache = new Map<string, string>();

/** CSS `url(...)` of the texture as a compact SVG (one path per colour). */
export function pixelUrl(name: SwatchName, seed = 7): string {
  const key = `${name}:${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const byColor = new Map<string, string>();
  pixelGrid(name, seed).forEach((row, y) =>
    row.forEach((c, x) => byColor.set(c, (byColor.get(c) ?? "") + `M${x} ${y}h1v1h-1z`))
  );
  let paths = "";
  byColor.forEach((d, c) => (paths += `<path fill='${c}' d='${d}'/>`));
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' shape-rendering='crispEdges'>${paths}</svg>`;
  const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  cache.set(key, url);
  return url;
}

/** One stylesheet defining `.tex-<swatch>` for every swatch; size the tile with background-size. */
export function textureCss(): string {
  return (Object.keys(swatches) as SwatchName[])
    .map((n) => `.tex-${n}{background-image:${pixelUrl(n)};background-size:64px 64px;image-rendering:pixelated}`)
    .join(" ");
}
