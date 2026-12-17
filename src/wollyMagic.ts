type Point = { x: number; y: number };
const ns = "http://www.w3.org/2000/svg";
function layer(world: HTMLElement): SVGSVGElement {
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:99999;filter:drop-shadow(0 0 4px #73eaff)";
  world.append(svg);
  return svg;
}
function thread(svg: SVGSVGElement, color: string): SVGPathElement {
  const path = document.createElementNS(ns, "path");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", color);
  path.setAttribute("stroke-width", "1.7");
  path.setAttribute("stroke-linecap", "round");
  svg.append(path);
  return path;
}
function spark(svg: SVGSVGElement, point: Point): void {
  const star = thread(svg, "#fff5ba");
  star.setAttribute("d", "M" + point.x + " " + point.y + "m0 -5v10m-5 -5h10");
  star.animate([{ opacity: 0.3 }, { opacity: 1 }, { opacity: 0.55 }], {
    duration: 620,
    iterations: 3,
  });
}
export function constellation(
  world: HTMLElement,
): (point: Point | null) => void {
  const svg = layer(world),
    line = thread(svg, "#b3e9ff");
  let last: Point | undefined,
    route = "";
  return (point) => {
    if (!point) {
      svg.animate([{ opacity: 1 }, { opacity: 0 }], 800).onfinish = () =>
        svg.remove();
      return;
    }
    if (last && Math.hypot(last.x - point.x, last.y - point.y) < 26) return;
    route += (last ? " L" : "M") + point.x + " " + point.y;
    line.setAttribute("d", route);
    spark(svg, point);
    last = point;
  };
}
export function snowSpiral(
  world: HTMLElement,
  center: Point,
  radius: number,
): void {
  const svg = layer(world);
  for (let i = 0; i < 6; i++) {
    const path = thread(svg, ["#ffeb91", "#8bfaff", "#ffafe2"][i % 3]);
    path.style.transformOrigin = center.x + "px " + center.y + "px";
    const angle = i * 60;
    path.setAttribute(
      "d",
      "M" +
        center.x +
        " " +
        center.y +
        "h" +
        radius +
        "m" +
        -radius * 0.32 +
        " 0l" +
        radius * 0.17 +
        " -12m" +
        -radius * 0.17 +
        " 12l" +
        radius * 0.17 +
        " 12",
    );
    path.animate(
      [
        { transform: "rotate(" + angle + "deg) scale(.08)", opacity: 0 },
        {
          transform: "rotate(" + (angle + 155) + "deg) scale(1.12)",
          opacity: 1,
          offset: 0.6,
        },
        { transform: "rotate(" + (angle + 180) + "deg) scale(1)", opacity: 0 },
      ],
      { duration: 1350, easing: "ease-in-out", fill: "forwards" },
    );
  }
  svg.animate([{ opacity: 1 }, { opacity: 1 }], 1360).onfinish = () =>
    svg.remove();
}
