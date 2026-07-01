import { useBuilderStore } from "./hooks/useBuilderStore";
import { useCanvas } from "./hooks/useCanvas";

const COMPONENTS = [
  "Hero",
  "Navbar",
  "Text",
  "Image",
  "Button",
  "Cards",
  "Gallery",
  "Pricing",
  "FAQ",
  "Footer"
];

function App() {
  const { objects, selectedDetails, syncObjects, syncSelection } = useBuilderStore();

  const {
    canvasRef,
    workspaceRef,
    handleCanvasDrop,
    handleCanvasDragOver,
    addComponent
  } = useCanvas({
    onObjectsChange: syncObjects,
    onSelectionChange: syncSelection
  });

  const handleDragStart = (event, type) => {
    event.dataTransfer.setData("application/x-builder-component", type);
    event.dataTransfer.effectAllowed = "copy";
  };

  return (
    <main className="builder-shell">
      <aside className="sidebar sidebar-left" aria-label="Components">
        <div className="panel-heading">
          <p className="eyebrow">Builder</p>
          <h1>Components</h1>
        </div>

        <div className="component-list">
          {COMPONENTS.map((type) => (
            <button
              className="component-tile"
              draggable
              key={type}
              onClick={() => addComponent(type)}
              onDragStart={(event) => handleDragStart(event, type)}
              type="button"
            >
              <span className="component-icon" aria-hidden="true">
                {type.slice(0, 1)}
              </span>
              <span>{type}</span>
            </button>
          ))}
        </div>
      </aside>

      <section className="workspace-column" aria-label="Canvas workspace">
        <div className="topbar">
          <div>
            <p className="eyebrow">Canvas</p>
            <h2>Website builder MVP</h2>
          </div>
          <div className="status-pill">{objects.length} elements</div>
        </div>

        <div
          className="canvas-workspace"
          onDragOver={handleCanvasDragOver}
          onDrop={handleCanvasDrop}
          ref={workspaceRef}
        >
          <canvas ref={canvasRef} />
        </div>
      </section>

      <aside className="sidebar sidebar-right" aria-label="Properties">
        <div className="panel-heading">
          <p className="eyebrow">Inspector</p>
          <h2>Properties</h2>
        </div>

        <section className="property-section">
          <h3>Selected element</h3>
          {selectedDetails ? (
            <dl className="property-grid">
              <div>
                <dt>ID</dt>
                <dd>{selectedDetails.id}</dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>{selectedDetails.type}</dd>
              </div>
              <div>
                <dt>Position</dt>
                <dd>
                  X {selectedDetails.x}, Y {selectedDetails.y}
                </dd>
              </div>
              <div>
                <dt>Width</dt>
                <dd>{selectedDetails.width}px</dd>
              </div>
              <div>
                <dt>Height</dt>
                <dd>{selectedDetails.height}px</dd>
              </div>
            </dl>
          ) : (
            <p className="empty-state">Select an element on the canvas.</p>
          )}
        </section>

        <section className="property-section preview-panel">
          <h3>Preview</h3>
        </section>
      </aside>
    </main>
  );
}

export default App;
