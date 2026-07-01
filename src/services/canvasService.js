import * as fabric from "fabric";
import { createComponentPlaceholder, serializeFabricObject } from "../utils/componentFactory";

const GRID_SIZE = 32;

export function createBuilderCanvas(canvasElement, workspaceElement) {
  const canvas = new fabric.Canvas(canvasElement, {
    backgroundColor: "#f8fafc",
    preserveObjectStacking: true,
    selection: true,
    stopContextMenu: true
  });

  canvas.controlsAboveOverlay = true;
  canvas.selectionColor = "rgba(37, 99, 235, 0.12)";
  canvas.selectionBorderColor = "#2563eb";
  canvas.selectionLineWidth = 1;

  resizeCanvasToWorkspace(canvas, workspaceElement);
  installInfiniteGrid(canvas);

  return canvas;
}

export function resizeCanvasToWorkspace(canvas, workspaceElement) {
  const bounds = workspaceElement.getBoundingClientRect();
  canvas.setDimensions({
    width: Math.max(bounds.width, 320),
    height: Math.max(bounds.height, 320)
  });
  canvas.requestRenderAll();
}

export function addComponentToCanvas(canvas, type, point = {}) {
  const object = createComponentPlaceholder(type, {
    x: point.x ?? canvas.getWidth() / 2,
    y: point.y ?? canvas.getHeight() / 2
  });

  canvas.add(object);
  canvas.setActiveObject(object);
  canvas.requestRenderAll();

  return object;
}

export function removeSelectedObject(canvas) {
  const activeObjects = canvas.getActiveObjects();
  if (!activeObjects.length) {
    return;
  }

  activeObjects.forEach((object) => canvas.remove(object));
  canvas.discardActiveObject();
  canvas.requestRenderAll();
}

export async function duplicateSelectedObject(canvas) {
  const activeObject = canvas.getActiveObject();
  if (!activeObject) {
    return;
  }

  const clone = await activeObject.clone(["builderType"]);
  clone.set({
    id: crypto.randomUUID(),
    builderType: activeObject.builderType,
    left: activeObject.left + 24,
    top: activeObject.top + 24
  });

  canvas.add(clone);
  canvas.setActiveObject(clone);
  canvas.requestRenderAll();
}

export function getCanvasObjects(canvas) {
  return canvas
    .getObjects()
    .filter((object) => object.builderType)
    .map(serializeFabricObject);
}

export function getSelectedObjectData(canvas) {
  const activeObject = canvas.getActiveObject();
  if (!activeObject || !activeObject.builderType) {
    return null;
  }

  return serializeFabricObject(activeObject);
}

export function disposeBuilderCanvas(canvas) {
  canvas.dispose();
}

function installInfiniteGrid(canvas) {
  canvas.on("before:render", () => {
    drawGrid(canvas);
  });
}

function drawGrid(canvas) {
  const context = canvas.getContext();
  const width = canvas.getWidth();
  const height = canvas.getHeight();
  const viewportTransform = canvas.viewportTransform || [1, 0, 0, 1, 0, 0];
  const zoom = viewportTransform[0];
  const offsetX = viewportTransform[4] % (GRID_SIZE * zoom);
  const offsetY = viewportTransform[5] % (GRID_SIZE * zoom);

  context.save();
  context.clearRect(0, 0, width, height);
  context.fillStyle = "#f8fafc";
  context.fillRect(0, 0, width, height);
  context.strokeStyle = "#e2e8f0";
  context.lineWidth = 1;

  for (let x = offsetX; x < width; x += GRID_SIZE * zoom) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }

  for (let y = offsetY; y < height; y += GRID_SIZE * zoom) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  context.restore();
}
