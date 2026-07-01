import * as fabric from "fabric";

const COMPONENT_SIZES = {
  Hero: { width: 520, height: 240 },
  Navbar: { width: 520, height: 72 },
  Text: { width: 280, height: 96 },
  Image: { width: 320, height: 220 },
  Button: { width: 160, height: 56 },
  Cards: { width: 480, height: 240 },
  Gallery: { width: 520, height: 260 },
  Pricing: { width: 480, height: 300 },
  FAQ: { width: 460, height: 240 },
  Footer: { width: 520, height: 120 }
};

const COMPONENT_COLORS = {
  Hero: "#2563eb",
  Navbar: "#0f172a",
  Text: "#475569",
  Image: "#0891b2",
  Button: "#16a34a",
  Cards: "#9333ea",
  Gallery: "#db2777",
  Pricing: "#ea580c",
  FAQ: "#7c3aed",
  Footer: "#334155"
};

export function createComponentPlaceholder(type, point) {
  const size = COMPONENT_SIZES[type] ?? { width: 320, height: 160 };
  const color = COMPONENT_COLORS[type] ?? "#2563eb";
  const id = crypto.randomUUID();

  const rect = new fabric.Rect({
    width: size.width,
    height: size.height,
    fill: "#ffffff",
    stroke: color,
    strokeWidth: 2,
    rx: 6,
    ry: 6,
    shadow: new fabric.Shadow({
      color: "rgba(15, 23, 42, 0.12)",
      blur: 18,
      offsetX: 0,
      offsetY: 8
    }),
    originX: "center",
    originY: "center"
  });

  const label = new fabric.Textbox(type, {
    width: size.width - 32,
    fill: color,
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
    fontSize: 22,
    fontWeight: 700,
    textAlign: "center",
    originX: "center",
    originY: "center"
  });

  const group = new fabric.Group([rect, label], {
    id,
    builderType: type,
    left: point.x,
    top: point.y,
    width: size.width,
    height: size.height,
    originX: "center",
    originY: "center",
    transparentCorners: false,
    cornerColor: "#2563eb",
    cornerStrokeColor: "#ffffff",
    borderColor: "#2563eb",
    cornerSize: 10,
    padding: 0
  });

  group.setControlsVisibility({
    mtr: false
  });

  return group;
}

export function serializeFabricObject(object) {
  const bounds = object.getBoundingRect();

  return {
    id: object.id,
    type: object.builderType,
    x: bounds.left,
    y: bounds.top,
    width: bounds.width,
    height: bounds.height
  };
}
