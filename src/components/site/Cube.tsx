import type { SwatchName } from "@/content/pixels";

/** A small CSS 3D block using the page's `.tex-*` textures. Decorative. */
export function Cube({ swatch, size = 40, spin = false, hoverSpin = false, className = "" }: { swatch: SwatchName; size?: number; spin?: boolean; hoverSpin?: boolean; className?: string }) {
  const h = size / 2;
  const face = (transform: string, shade: number) => ({
    transform,
    backgroundSize: `${size}px ${size}px`,
    filter: shade === 1 ? undefined : `brightness(${shade})`,
  });
  return (
    <span aria-hidden className={`inline-block shrink-0 [perspective:400px] ${className}`} style={{ width: size, height: size }}>
      <span
        className={`cube block h-full w-full ${spin ? "animate-spin3d" : "[transform:rotateX(-24deg)_rotateY(-38deg)]"} ${
          hoverSpin ? "transition-transform duration-700 ease-out group-hover:[transform:rotateX(-24deg)_rotateY(142deg)]" : ""
        }`}
      >
        <i className={`tex-${swatch}`} style={face(`translateZ(${h}px)`, 0.82)} />
        <i className={`tex-${swatch}`} style={face(`rotateY(180deg) translateZ(${h}px)`, 0.82)} />
        <i className={`tex-${swatch}`} style={face(`rotateY(90deg) translateZ(${h}px)`, 0.66)} />
        <i className={`tex-${swatch}`} style={face(`rotateY(-90deg) translateZ(${h}px)`, 0.66)} />
        <i className={`tex-${swatch}`} style={face(`rotateX(90deg) translateZ(${h}px)`, 1.08)} />
        <i className={`tex-${swatch}`} style={face(`rotateX(-90deg) translateZ(${h}px)`, 0.5)} />
      </span>
    </span>
  );
}
