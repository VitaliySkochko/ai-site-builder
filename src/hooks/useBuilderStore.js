import { useCallback, useMemo, useState } from "react";

export function useBuilderStore() {
  const [objects, setObjects] = useState([]);
  const [selectedObject, setSelectedObject] = useState(null);

  const syncObjects = useCallback((nextObjects) => {
    setObjects(nextObjects);
  }, []);

  const syncSelection = useCallback((nextSelection) => {
    setSelectedObject(nextSelection);
  }, []);

  const selectedDetails = useMemo(() => {
    if (!selectedObject) {
      return null;
    }

    return {
      ...selectedObject,
      x: Math.round(selectedObject.x),
      y: Math.round(selectedObject.y),
      width: Math.round(selectedObject.width),
      height: Math.round(selectedObject.height)
    };
  }, [selectedObject]);

  return {
    objects,
    selectedDetails,
    syncObjects,
    syncSelection
  };
}
