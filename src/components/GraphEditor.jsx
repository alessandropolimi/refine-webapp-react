// src/components/GraphEditor.jsx

// React hooks for state management and lifecycle
import { useEffect, useMemo, useState } from "react";

// ReactFlow library used to render and interact with graphs
import ReactFlow, { Background, Controls } from "reactflow";
import "reactflow/dist/style.css";

// Builds a simple grid layout for nodes so they are always visible
function buildLayoutNodes(rawNodes) {
  // Simple grid layout
  const cols = 3;

  return rawNodes.map((n, idx) => ({
    id: n.id,
    position: {
      x: (idx % cols) * 220,
      y: Math.floor(idx / cols) * 120,
    },
    data: { label: n.label },
    type: "default",
  }));
}

// Converts raw edge data from JSON into ReactFlow edges
function buildEdges(rawEdges) {
  return rawEdges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.label,
    type: "default",
  }));
}

// Main graph editor component
export default function GraphEditor({
  videoId,
  frameIndex,
  frameData, // { nodes: [...], edges: [...] } coming from JSON
  readOnly = false,
  onSaveToDB, // optional callback to save changes to database
}) {
  // Key used to store graph edits in localStorage
  const storageKey = `graphEdits:${videoId}:frame:${frameIndex}`;

  // Load base graph state from JSON
  const base = useMemo(() => {
    const rawNodes = frameData?.nodes ?? [];
    const rawEdges = frameData?.edges ?? [];

    return {
      nodes: buildLayoutNodes(rawNodes),
      edges: buildEdges(rawEdges),
    };
  }, [frameData]);

  // Editable graph state
  const [nodes, setNodes] = useState(base.nodes);
  const [edges, setEdges] = useState(base.edges);

  // Currently selected element (node or edge)
  const [selected, setSelected] = useState(null); // {type:'node'|'edge', id}
  const [editLabel, setEditLabel] = useState("");

  // List of changes to be saved in the database
  const [changes, setChanges] = useState([]); // {id,type,newLabel}

  // When frame changes, reset state and load from localStorage if available
  useEffect(() => {
    setNodes(base.nodes);
    setEdges(base.edges);
    setSelected(null);
    setEditLabel("");
    setChanges([]);

    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.nodes && parsed?.edges) {
          setNodes(parsed.nodes);
          setEdges(parsed.edges);
        }
      } catch {}
    }
  }, [base.nodes, base.edges, storageKey]);

  // Select a node and load its label
  function selectNode(_, node) {
    setSelected({ type: "node", id: node.id });
    setEditLabel(node.data?.label ?? "");
  }

  // Select an edge and load its label
  function selectEdge(_, edge) {
    setSelected({ type: "edge", id: edge.id });
    setEditLabel(edge.label ?? "");
  }

  // Apply edited label to selected node or edge
  function applyLabel() {
    if (!selected) return;

    if (selected.type === "node") {
      setNodes((prev) =>
        prev.map((n) =>
          n.id === selected.id
            ? { ...n, data: { ...n.data, label: editLabel } }
            : n
        )
      );
      setChanges((prev) =>
        upsertChange(prev, selected.id, "node", editLabel)
      );
    } else {
      setEdges((prev) =>
        prev.map((e) =>
          e.id === selected.id ? { ...e, label: editLabel } : e
        )
      );
      setChanges((prev) =>
        upsertChange(prev, selected.id, "edge", editLabel)
      );
    }
  }

  // Delete selected node or edge
  function deleteSelected() {
    if (!selected) return;

    if (selected.type === "node") {
      const nodeId = selected.id;

      setNodes((prev) => prev.filter((n) => n.id !== nodeId));
      // Also remove connected edges
      setEdges((prev) =>
        prev.filter((e) => e.source !== nodeId && e.target !== nodeId)
      );
      setChanges((prev) =>
        upsertChange(prev, nodeId, "node", "")
      ); // empty label = deleted
    } else {
      const edgeId = selected.id;

      setEdges((prev) => prev.filter((e) => e.id !== edgeId));
      setChanges((prev) =>
        upsertChange(prev, edgeId, "edge", "")
      ); // empty label = deleted
    }

    setSelected(null);
    setEditLabel("");
  }

  // Save graph state locally in the browser
  function saveLocal() {
    localStorage.setItem(storageKey, JSON.stringify({ nodes, edges }));
  }

  // Save graph locally and optionally in the database
  async function saveEverywhere() {
    saveLocal();

    if (onSaveToDB && changes.length) {
      await onSaveToDB(changes);
      setChanges([]); // changes already saved
    }
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 280px",
        gap: 12,
        height: "70vh",
      }}
    >
      {/* Graph visualization */}
      <div
        style={{
          border: "1px solid #eee",
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodeClick={readOnly ? undefined : selectNode}
          onEdgeClick={readOnly ? undefined : selectEdge}
          nodesDraggable={!readOnly}
          nodesConnectable={false}
          elementsSelectable={!readOnly}
          fitView
        >
          <Background />
          <Controls />
        </ReactFlow>
      </div>

      {/* Side editor panel */}
      <div
        style={{
          border: "1px solid #eee",
          borderRadius: 10,
          padding: 12,
          background: "#fff",
        }}
      >
        <div style={{ fontWeight: 800, marginBottom: 8 }}>Editor</div>

        {!selected ? (
          <div style={{ fontSize: 13, color: "#555" }}>
            Clica un <b>nodo</b> o una <b>arista</b> para editar.
          </div>
        ) : (
          <>
            <div
              style={{ fontSize: 12, color: "#666", marginBottom: 6 }}
            >
              Seleccionado: <b>{selected.type}</b> —{" "}
              <span style={{ fontFamily: "monospace" }}>
                {selected.id}
              </span>
            </div>

            <div style={{ fontSize: 13, marginBottom: 6 }}>
              Label
            </div>

            <input
              value={editLabel}
              onChange={(e) => setEditLabel(e.target.value)}
              disabled={readOnly}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #ddd",
                marginBottom: 10,
              }}
            />

            <button
              onClick={applyLabel}
              disabled={readOnly}
              style={btnStyle("#111")}
            >
              Apply label
            </button>

            <button
              onClick={deleteSelected}
              disabled={readOnly}
              style={{ ...btnStyle("#b91c1c"), marginTop: 8 }}
            >
              Delete
            </button>
          </>
        )}

        <hr style={{ margin: "14px 0" }} />

        <button onClick={saveLocal} style={btnStyle("#6b7280")}>
          Save (local)
        </button>

        <button
          onClick={saveEverywhere}
          style={{ ...btnStyle("#e11d48"), marginTop: 8 }}
        >
          Save (local + DB)
        </button>

        <div style={{ fontSize: 12, color: "#666", marginTop: 10 }}>
          Guardado local en:{" "}
          <span style={{ fontFamily: "monospace" }}>
            {storageKey}
          </span>
        </div>
      </div>
    </div>
  );
}

// Inserts or updates a change in the changes list
function upsertChange(list, id, type, newLabel) {
  const idx = list.findIndex((c) => c.id === id && c.type === type);
  const item = { id, type, newLabel };

  if (idx === -1) return [...list, item];

  const copy = [...list];
  copy[idx] = item;
  return copy;
}

// Returns a shared button style
function btnStyle(bg) {
  return {
    width: "100%",
    border: "none",
    borderRadius: 8,
    padding: "10px 12px",
    cursor: "pointer",
    fontWeight: 800,
    color: "#fff",
    background: bg,
  };
}
