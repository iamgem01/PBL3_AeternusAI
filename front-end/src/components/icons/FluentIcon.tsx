import { forwardRef, type SVGProps } from "react";

export interface FluentIconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
  title?: string;
}

type Artwork = { viewBox: string; body: string };
const parseArtwork = (markup: string): Artwork => ({
  viewBox: markup.match(/viewBox="([^"]+)"/)?.[1] ?? "0 0 24 24",
  body: markup.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, ""),
});

// SVG strings are build-time imports from the pinned official package, never user input.
export function createFluentIcon(name: string, regular: Record<number, string>, filled?: Record<number, string>, defaultSize: number | string = 24) {
  const parse = (assets: Record<number, string>) => Object.fromEntries(Object.entries(assets).map(([size, markup]) => [size, parseArtwork(markup)]));
  const regularArtwork = parse(regular);
  const filledArtwork = filled ? parse(filled) : regularArtwork;
  const Icon = forwardRef<SVGSVGElement, FluentIconProps>(({ size = defaultSize, className = "", title, fill, strokeWidth: _strokeWidth, children: _children, ...props }, ref) => {
    const numericSize = typeof size === "number" ? size : 24;
    const assets = fill && fill !== "none" ? filledArtwork : regularArtwork;
    const artwork = (numericSize <= 20 ? assets[20] : assets[24]) ?? assets[24] ?? assets[20];
    const label = props["aria-label"] || props["aria-labelledby"] || title;
    return <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={artwork.viewBox}
      fill="currentColor"
      stroke="none"
      focusable="false"
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={title}
      className={`fluent-icon ${className}`}
      data-fluent-icon={name}
      {...props}
      dangerouslySetInnerHTML={{ __html: artwork.body }}
    />;
  });
  Icon.displayName = `FluentIcon(${name})`;
  return Icon;
}
