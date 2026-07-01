import { useCallback, useEffect, useRef } from "react";
import {
  addComponentToCanvas,
  createBuilderCanvas,
  disposeBuilderCanvas,
  duplicateSelectedObject,
  getCanvasObjects,
  getSelectedObjectData,
  removeSelectedObject,
  resizeCanvasToWorkspace
} from "../services/canvasService";

export function useCanvas({ onObjectsChange, onSelectionChange }) {
  const canvasRef = useRef(null);
  const workspaceRef = useRef(null);
  const fabricCanvasRef = useRef(null);

  const syncStore = useCallback(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) {
      return;
    }

    onObjectsChange(getCanvasObjects(canvas));
    onSelectionChange(getSelectedObjectData(canvas));
  }, [onObjectsChange, onSelectionChange]);

  const addComponent = useCallback(
    (type, point) => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) {
        return;
      }

      addComponentToCanvas(canvas, type, point);
      syncStore();
    },
    [syncStore]
  );

  const handleCanvasDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }, []);

  const handleCanvasDrop = useCallback(
    (event) => {
      event.preventDefault();
      const type = event.dataTransfer.getData("application/x-builder-component");
      if (!type || !workspaceRef.current) {
        return;
      }

      const bounds = workspaceRef.current.getBoundingClientRect();
      addComponent(type, {
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top
      });
    },
    [addComponent]
  );

  useEffect(() => {
    if (!canvasRef.current || !workspaceRef.current) {
      return undefined;
    }

    const canvas = createBuilderCanvas(canvasRef.current, workspaceRef.current);
    fabricCanvasRef.current = canvas;

    const handleChanged = () => syncStore();
    const handleSelectionChanged = () => {
      onSelectionChange(getSelectedObjectData(canvas));
    };

    canvas.on("object:added", handleChanged);
    canvas.on("object:modified", handleChanged);
    canvas.on("object:moving", handleChanged);
    canvas.on("object:scaling", handleChanged);
    canvas.on("object:removed", handleChanged);
    canvas.on("selection:created", handleSelectionChanged);
    canvas.on("selection:updated", handleSelectionChanged);
    canvas.on("selection:cleared", handleSelectionChanged);

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvasToWorkspace(canvas, workspaceRef.current);
    });
    resizeObserver.observe(workspaceRef.current);

    const handleKeyDown = async (event) => {
      const isDuplicateShortcut =
        (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "d";

      if (isDuplicateShortcut) {
        event.preventDefault();
        await duplicateSelectedObject(canvas);
        syncStore();
        return;
      }

      if (event.key === "Delete" || event.key === "Backspace") {
        removeSelectedObject(canvas);
        syncStore();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    syncStore();

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      resizeObserver.disconnect();
      disposeBuilderCanvas(canvas);
      fabricCanvasRef.current = null;
    };
  }, [onSelectionChange, syncStore]);

  return {
    canvasRef,
    workspaceRef,
    handleCanvasDrop,
    handleCanvasDragOver,
    addComponent
  };
}
