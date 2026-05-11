import { useMemo, useState, useEffect, useCallback, useRef } from "react";
import angryIcon from "../assets/icons/vote_0.svg";
import sadIcon from "../assets/icons/vote_1.svg";
import neutralIcon from "../assets/icons/vote_2.svg";
import happyIcon from "../assets/icons/vote_3.svg";
import veryhappyIcon from "../assets/icons/vote_4.svg";

import GRAPH_DATA from "../assets/graphs/graph.json";

// ✅ React Flow (dibuja el grafo)
import ReactFlow, { Background, Controls } from "reactflow";
import "reactflow/dist/style.css";

// ✅ Layout automático
import dagre from "dagre";

const ICONS = [angryIcon, sadIcon, neutralIcon, happyIcon, veryhappyIcon];

const VIDEO_URLS = import.meta.glob("../assets/videos/video*.mp4", {
  eager: true,
  query: "?url",
  import: "default",
});

function RatingRow({ value, onChange, size = 22, activeBorder = "#22c55e" }) {
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      {ICONS.map((src, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i)}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            padding: 0,
          }}
        >
          <img
            src={src}
            alt={`rate-${i}`}
            style={{
              width: size,
              height: size,
              borderRadius: "50%",
              border:
                value === i
                  ? `2px solid ${activeBorder}`
                  : "2px solid transparent",
              boxSizing: "border-box",
              opacity: value === null ? 0.6 : 1,
            }}
          />
        </button>
      ))}
    </div>
  );
}

/** =========================
* Utils: convert JSON to ReactFlow and apply dagre layout
 *  ========================= */
function buildFlowGraph(rawNodes = [], rawEdges = [], direction = "LR") {
  const nodes = (rawNodes || []).map((n) => ({
    id: String(n.id),
    data: { label: n.label ?? n.id },
    position: { x: 0, y: 0 },
    style: {
      border: "1px solid #e5e7eb",
      borderRadius: 999,
      padding: "6px 10px",
      fontSize: 11,
      background: "#fff",
    },
  }));

  const edges = (rawEdges || []).map((e, idx) => ({
    id: String(e.id ?? `e-${e.source}-${e.target}-${idx}`),
    source: String(e.source),
    target: String(e.target),
    label: e.label ?? "",
    animated: false,
    style: { strokeWidth: 1 },
    labelStyle: { fontSize: 10, fill: "#374151" },
  }));

  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: direction });

  const nodeWidth = 120;
  const nodeHeight = 36;

  nodes.forEach((node) =>
    g.setNode(node.id, { width: nodeWidth, height: nodeHeight })
  );

  edges.forEach((edge) => {
    if (g.hasNode(edge.source) && g.hasNode(edge.target)) {
      g.setEdge(edge.source, edge.target);
    }
  });

  dagre.layout(g);

  const laidOutNodes = nodes.map((node) => {
    const pos = g.node(node.id);
    if (!pos) return node;
    return {
      ...node,
      position: { x: pos.x - nodeWidth / 2, y: pos.y - nodeHeight / 2 },
    };
  });

  return { nodes: laidOutNodes, edges };
}

function GraphPreview({ rawNodes, rawEdges, onClick }) {
  const { nodes, edges } = useMemo(
    () => buildFlowGraph(rawNodes, rawEdges, "LR"),
    [rawNodes, rawEdges]
  );

  return (
    <div
      onClick={onClick}
      style={{
        width: "100%",
        height: "100%",
        borderRadius: 8,
        border: "1px solid #f2f2f2",
        background: "#fafafa",
        overflow: "hidden",
        cursor: "pointer",
      }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        zoomOnScroll={false}
        panOnScroll={false}
        panOnDrag={false}
        preventScrolling={true}
      >
        <Background />
      </ReactFlow>
    </div>
  );
}

/** =========================================================
* GraphBigEditable: double click on node/edge to edit
 *  ========================================================= */
function GraphBigEditable({
  rawNodes,
  rawEdges,
  username,
  surveyId,
  videoId,
  frameIndex,
}) {
  const base = useMemo(
    () => buildFlowGraph(rawNodes, rawEdges, "LR"),
    [rawNodes, rawEdges]
  );

  const [nodes, setNodes] = useState(base.nodes);
  const [edges, setEdges] = useState(base.edges);

  const [editor, setEditor] = useState(null);

  const [isGraphReady, setIsGraphReady] = useState(false);

  useEffect(() => {
    setNodes(base.nodes);
    setEdges(base.edges);
    setEditor(null);
    setIsGraphReady(false);
  }, [base.nodes, base.edges, frameIndex]);

  const applyEdits = useCallback(
    (edits) => {
      setNodes((prevNodes) => {
        let next = prevNodes;

        const nodeEdits = edits.filter((e) => e.graph_element_type === "node");
        nodeEdits.forEach((e) => {
          const id = String(e.graph_element_id);
          const nl = e.graph_element_newlabel;

          if (nl == null || String(nl).trim() === "") {
            next = next.filter((n) => n.id !== id);
          } else {
            next = next.map((n) =>
              n.id === id
                ? { ...n, data: { ...n.data, label: String(nl) } }
                : n
            );
          }
        });

        return next;
      });

      setEdges((prevEdges) => {
        let next = prevEdges;

        const edgeEdits = edits.filter((e) => e.graph_element_type === "edge");
        edgeEdits.forEach((e) => {
          const id = String(e.graph_element_id);
          const nl = e.graph_element_newlabel;

          if (nl == null || String(nl).trim() === "") {
            next = next.filter((ed) => ed.id !== id);
          } else {
            next = next.map((ed) =>
              ed.id === id ? { ...ed, label: String(nl) } : ed
            );
          }
        });

        const nodeIds = new Set(base.nodes.map((n) => n.id));
        next = next.filter((ed) => nodeIds.has(ed.source) && nodeIds.has(ed.target));

        return next;
      });
    },
    [base.nodes]
  );

  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (!username || !surveyId || !videoId || frameIndex == null) {
        if (!cancelled) setIsGraphReady(true);
        return;
      }

      const url =
        `http://localhost/api/get_graph_edits.php` +
        `?username=${encodeURIComponent(username)}` +
        `&survey_id=${encodeURIComponent(String(surveyId))}` +
        `&video_id=${encodeURIComponent(videoId)}` +
        `&video_frame=${encodeURIComponent(String(frameIndex))}`;

      try {
        const r = await fetch(url);
        const t = await r.text().catch(() => "");
        if (cancelled) return;

        if (!t) {
          setIsGraphReady(true);
          return;
        }

        let edits = [];
        try {
          const j = JSON.parse(t);
          edits = Array.isArray(j) ? j : [];
        } catch {
          edits = [];
        }

        if (edits.length) applyEdits(edits);
      } catch {
      } finally {
        if (!cancelled) setIsGraphReady(true);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [username, surveyId, videoId, frameIndex, applyEdits]);

  async function persistEdit({ type, id, newLabelOrNull }) {
    await fetch("http://localhost/api/save_graph_edit.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username,
        survey_id: surveyId,
        video_id: videoId,
        video_frame: frameIndex,
        graph_element_id: id,
        graph_element_type: type,
        graph_element_newlabel: newLabelOrNull,
      }),
    });
  }

  const onNodeDoubleClick = useCallback((_, node) => {
    setEditor({
      type: "node",
      id: String(node.id),
      value: String(node.data?.label ?? ""),
    });
  }, []);

  const onEdgeDoubleClick = useCallback((_, edge) => {
    setEditor({
      type: "edge",
      id: String(edge.id),
      value: String(edge.label ?? ""),
    });
  }, []);

  async function commitEdit() {
    if (!editor) return;

    const trimmed = String(editor.value ?? "").trim();
    const isDelete = trimmed === "";

    if (editor.type === "node") {
      setNodes((prev) => {
        if (isDelete) return prev.filter((n) => n.id !== editor.id);
        return prev.map((n) =>
          n.id === editor.id
            ? { ...n, data: { ...n.data, label: trimmed } }
            : n
        );
      });
      if (isDelete) {
        setEdges((prev) =>
          prev.filter((e) => e.source !== editor.id && e.target !== editor.id)
        );
      }
    } else {
      setEdges((prev) => {
        if (isDelete) return prev.filter((e) => e.id !== editor.id);
        return prev.map((e) =>
          e.id === editor.id ? { ...e, label: trimmed } : e
        );
      });
    }

    try {
      await persistEdit({
        type: editor.type,
        id: editor.id,
        newLabelOrNull: isDelete ? null : trimmed,
      });
    } catch {}

    setEditor(null);
  }

  async function deleteElement() {
    if (!editor) return;

    if (editor.type === "node") {
      setNodes((prev) => prev.filter((n) => n.id !== editor.id));
      setEdges((prev) =>
        prev.filter((e) => e.source !== editor.id && e.target !== editor.id)
      );
    } else {
      setEdges((prev) => prev.filter((e) => e.id !== editor.id));
    }

    try {
      await persistEdit({
        type: editor.type,
        id: editor.id,
        newLabelOrNull: null,
      });
    } catch {}

    setEditor(null);
  }

  if (!isGraphReady) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#6b7280",
          fontWeight: 700,
        }}
      >
        Loading graph…
      </div>
    );
  }

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        nodesDraggable={false}
        nodesConnectable={false}
        onNodeDoubleClick={onNodeDoubleClick}
        onEdgeDoubleClick={onEdgeDoubleClick}
      >
        <Background />
        <Controls />
      </ReactFlow>

      {editor && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "45%",
            transform: "translate(-50%, -50%)",
            display: "flex",
            gap: 6,
            alignItems: "center",
            zIndex: 50,
          }}
        >
          <input
            autoFocus
            value={editor.value}
            onChange={(e) => setEditor({ ...editor, value: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitEdit();
              if (e.key === "Escape") setEditor(null);
            }}
            onBlur={() => commitEdit()}
            style={{
              width: 260,
              height: 34,
              borderRadius: 4,
              border: "2px solid #3b82f6",
              outline: "none",
              padding: "0 10px",
              fontSize: 14,
              background: "#fff",
              boxShadow: "0 8px 20px rgba(0,0,0,0.10)",
            }}
          />
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={deleteElement}
            style={{
              height: 34,
              padding: "0 10px",
              border: "none",
              borderRadius: 4,
              background: "#ef4444",
              color: "#fff",
              fontWeight: 800,
              cursor: "pointer",
              boxShadow: "0 8px 20px rgba(0,0,0,0.10)",
            }}
          >
            DELETE
          </button>
        </div>
      )}
    </div>
  );
}

export default function QuestionPage({
  pageIndex,
  surveyId,
  username,
  goBack,
  goNext,
}) {
  const totalTasks = 7;
  const taskNumber = pageIndex;

  const [step, setStep] = useState(1);

  // ---- Step 1 ----
  const [useAiRating, setUseAiRating] = useState(null);
  const [trustMeter, setTrustMeter] = useState(null);
  const [whyBadText, setWhyBadText] = useState("");

  // ---- Step 3 ----
  const [textualReliance, setTextualReliance] = useState(null);
  const [graphReliance, setGraphReliance] = useState(null);
  const [noticedText, setNoticedText] = useState("");
  const [resetTrust, setResetTrust] = useState(null);

  const [openGraphIndex, setOpenGraphIndex] = useState(null);

  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

// Lock to prevent double "Back" clicks and page jumps
  const backNavLock = useRef(false);

  const graphEntry = useMemo(() => {
    const list = Array.isArray(GRAPH_DATA) ? GRAPH_DATA : [];
    if (!list.length) return null;
    const idx = Math.max(0, Math.min(list.length - 1, taskNumber - 1));
    return list[idx];
  }, [taskNumber]);

  const framesCount = useMemo(() => {
    const n = Array.isArray(graphEntry?.nodes) ? graphEntry.nodes.length : 0;
    const e = Array.isArray(graphEntry?.edges) ? graphEntry.edges.length : 0;
    return Math.min(n, e);
  }, [graphEntry]);

  const frameIndexes = useMemo(() => {
    if (!framesCount) return [];
    if (framesCount === 1) return [0];
    if (framesCount === 2) return [0, 1];
    return [0, Math.floor((framesCount - 1) / 2), framesCount - 1];
  }, [framesCount]);

  const graphs = useMemo(() => {
    if (!graphEntry || !frameIndexes.length) return [];
    return frameIndexes.map((fi, idx) => ({
      title: `Graph ${idx + 1}`,
      frameIndex: fi,
      nodes: graphEntry.nodes?.[fi] || [],
      edges: graphEntry.edges?.[fi] || [],
    }));
  }, [graphEntry, frameIndexes]);

  const videoKey = `../assets/videos/video${taskNumber}.mp4`;
  const videoSrc = VIDEO_URLS[videoKey];
  const videoId = `video${taskNumber}`;

  async function saveStepPayload(payload) {
    const res = await fetch("http://localhost/api/save_answer.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const text = await res.text().catch(() => "");
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {}

    if (!res.ok) {
      const msg =
        (json && json.error) || text || `HTTP ${res.status} saving answer`;
      throw new Error(msg);
    }

    return json;
  }

  useEffect(() => {
    let cancelled = false;

    setSaveError("");
    setStep(1);
    setUseAiRating(null);
    setTrustMeter(null);
    setWhyBadText("");
    setTextualReliance(null);
    setGraphReliance(null);
    setNoticedText("");
    setResetTrust(null);
    setOpenGraphIndex(null);

// Release the lock when changing page (just in case)
    backNavLock.current = false;

    if (!surveyId || !username) return;

    const url =
      `http://localhost/api/get_answer.php` +
      `?username=${encodeURIComponent(username)}` +
      `&survey_id=${encodeURIComponent(String(surveyId))}` +
      `&step=${encodeURIComponent(String(taskNumber))}`;

    fetch(url)
      .then(async (r) => {
        const text = await r.text().catch(() => "");
        if (!text) return null;
        try {
          return JSON.parse(text);
        } catch {
          throw new Error(
            "get_answer.php returned non-JSON: " + text.slice(0, 200)
          );
        }
      })
      .then((data) => {
        if (cancelled) return;
        if (!data) return;

        if (data.answer_rely_before != null)
          setUseAiRating(Number(data.answer_rely_before));
        if (data.answer_trustmeter_before != null)
          setTrustMeter(Number(data.answer_trustmeter_before));
        if (data.answer_trustmeter_before_comment != null)
          setWhyBadText(String(data.answer_trustmeter_before_comment));

        if (data.answer_rely_answer != null)
          setTextualReliance(Number(data.answer_rely_answer));
        if (data.answer_rely_graph != null)
          setGraphReliance(Number(data.answer_rely_graph));
        if (data.answer_comment != null) setNoticedText(String(data.answer_comment));
        if (data.answer_trustmeter_after != null)
          setResetTrust(Number(data.answer_trustmeter_after));
      })
      .catch((e) => {
        if (cancelled) return;
        console.error("get_answer.php error:", e);
      });

    return () => {
      cancelled = true;
    };
  }, [pageIndex, surveyId, username, taskNumber]);

  function handleBack() {
    setSaveError("");

// If a modal is open, close it first (UX)
    if (openGraphIndex !== null) {
      setOpenGraphIndex(null);
      return;
    }

    // Internal step (1-2-3): back only go down step
    if (step > 1) {
      setStep((s) => Math.max(1, s - 1));
      return;
    }

// Already on step 1: prevent double navigation
    if (backNavLock.current) return;
    backNavLock.current = true;

    goBack();

// Release the lock shortly after (to avoid multiple clicks)
    setTimeout(() => {
      backNavLock.current = false;
    }, 400);
  }

  async function handlePrimary() {
    if (isSaving) return;
    setSaveError("");

    if (!username || !surveyId) {
      setSaveError("Missing username or surveyId. Go back and enter again.");
      return;
    }

    try {
      setIsSaving(true);

      if (step === 1) {
        await saveStepPayload({
          username,
          survey_id: surveyId,
          step: taskNumber,
          video_id: videoId,
          answer_rely_before: useAiRating,
          answer_trustmeter_before: trustMeter,
          answer_trustmeter_before_comment: trustMeter === 0 ? whyBadText : null,
        });
        setStep(2);
        return;
      }

      if (step === 2) {
        setStep(3);
        return;
      }

      await saveStepPayload({
        username,
        survey_id: surveyId,
        step: taskNumber,
        video_id: videoId,
        answer_rely_answer: textualReliance,
        answer_rely_graph: graphReliance,
        answer_comment: noticedText,
        answer_trustmeter_after: resetTrust,
      });

      goNext();
    } catch (e) {
      setSaveError(String(e?.message || e));
    } finally {
      setIsSaving(false);
    }
  }

  /** EXIT*/
  async function handleExit() {
    if (openGraphIndex !== null) {
      setOpenGraphIndex(null);
      return;
    }

    if (isSaving) return;
    setSaveError("");

    if (!username || !surveyId) {
      goBack();
      return;
    }

    try {
      setIsSaving(true);

      if (step === 1) {
        await saveStepPayload({
          username,
          survey_id: surveyId,
          step: taskNumber,
          video_id: videoId,
          answer_rely_before: useAiRating,
          answer_trustmeter_before: trustMeter,
          answer_trustmeter_before_comment: trustMeter === 0 ? whyBadText : null,
        });
      } else if (step === 3) {
        await saveStepPayload({
          username,
          survey_id: surveyId,
          step: taskNumber,
          video_id: videoId,
          answer_rely_answer: textualReliance,
          answer_rely_graph: graphReliance,
          answer_comment: noticedText,
          answer_trustmeter_after: resetTrust,
        });
      }
    } catch (e) {
      setSaveError(String(e?.message || e));
      return;
    } finally {
      setIsSaving(false);
    }

    goBack();
  }

  const primaryLabel =
    step === 1 ? "Ask Model" : step === 2 ? "Rate Answer" : "Continue";

  const primaryDisabled =
    isSaving ||
    (step === 1 &&
      (useAiRating === null ||
        trustMeter === null ||
        (trustMeter === 0 && !whyBadText.trim()))) ||
    (step === 3 &&
      (textualReliance === null ||
        graphReliance === null ||
        resetTrust === null));

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        background: "#ffffff",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        position: "relative",
      }}
    >
      <div
        style={{
          width: "95%",
          maxWidth: 1400,
          display: "flex",
          gap: 28,
          alignItems: "flex-start",
        }}
      >
        {/* LEFT */}
        <div style={{ flex: 1.05 }}>
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 26, fontWeight: 700, color: "#111" }}>
              Task {taskNumber}/{totalTasks}
            </div>
            <div style={{ marginTop: 10, fontSize: 14, color: "#444" }}>
              Here is a video showing a task that one day we want to train a robot to perform:
            </div>
          </div>

          <div
            style={{
              background: "#fff",
              borderRadius: 10,
              border: "1px solid #eaeaea",
              overflow: "hidden",
              width: "100%",
              boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
            }}
          >
            {!videoSrc ? (
              <div style={{ padding: 16, color: "#b91c1c", fontWeight: 600 }}>
                Video not found: {videoKey}
              </div>
            ) : (
              <video
                key={videoSrc}
                controls
                style={{ width: "100%", display: "block" }}
              >
                <source src={videoSrc} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            )}
          </div>
        </div>

        {/* RIGHT */}
        <div style={{ flex: 1.6, minHeight: 540, position: "relative" }}>
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: "#111",
              marginBottom: 10,
            }}
          >
            {step === 1 ? "1. Start" : step === 2 ? "2. Ask Model" : "3. Rate Answers"}
          </div>

          {saveError && (
            <div
              style={{
                background: "#fee2e2",
                border: "1px solid #fecaca",
                color: "#991b1b",
                padding: "10px 12px",
                borderRadius: 8,
                marginBottom: 12,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {saveError}
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <div style={{ paddingTop: 6 }}>
              <div style={{ fontSize: 14, color: "#333", marginBottom: 10 }}>
                How likely would you be to use an AI model to summarise the content of this video
                for you?
              </div>

              <div style={{ display: "flex", justifyContent: "center", marginBottom: 22 }}>
                <RatingRow value={useAiRating} onChange={setUseAiRating} size={22} />
              </div>

              <div style={{ fontSize: 14, color: "#333", marginBottom: 10 }}>
                Before starting please set the{" "}
                <span style={{ color: "#e11d48" }}>Trust Meter</span> below:
              </div>

              <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
                <RatingRow value={trustMeter} onChange={setTrustMeter} size={22} />
              </div>

              {trustMeter === 0 && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ color: "#e11d48", fontSize: 13, marginBottom: 8 }}>
                    Why is your vote so bad?
                  </div>
                  <textarea
                    value={whyBadText}
                    onChange={(e) => setWhyBadText(e.target.value)}
                    style={{
                      width: "100%",
                      minHeight: 140,
                      borderRadius: 8,
                      border: "1px solid #e5e7eb",
                      padding: 12,
                      fontSize: 14,
                      outline: "none",
                      resize: "none",
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div style={{ paddingTop: 6 }}>
              <div style={{ fontSize: 14, color: "#333", marginBottom: 16 }}>
                Answers given by the AI Model.
              </div>

              <div style={{ fontSize: 14, color: "#333", marginBottom: 6 }}>
                <span style={{ color: "#666" }}>Question:</span>{" "}
                <strong>{graphEntry?.question || "—"}</strong>
              </div>

              <div style={{ fontSize: 14, color: "#333", marginBottom: 20 }}>
                <span style={{ color: "#666" }}>Answer:</span>{" "}
                <span style={{ color: "#e11d48", fontWeight: 700 }}>
                  {graphEntry?.answer || "—"}
                </span>
              </div>

              <div style={{ fontSize: 14, color: "#333", marginBottom: 12 }}>
                These are the graphs generated by the AI Model describing objects and actions. You
                can modify them by changing and deleting nodes and edges.
                <br />
                <span style={{ color: "#6b7280", fontSize: 12 }}>
                  (Open a graph and double-click a node/edge to edit.)
                </span>
              </div>

              {!graphs.length ? (
                <div style={{ marginTop: 10, color: "#b91c1c", fontWeight: 600 }}>
                  No graph data found for this task.
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    gap: 18,
                    marginTop: 16,
                    flexWrap: "wrap",
                    alignItems: "flex-start",
                  }}
                >
                  {graphs.map((g, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setOpenGraphIndex(idx)}
                      style={{
                        width: 210,
                        height: 150,
                        borderRadius: 10,
                        border: "1px solid #efefef",
                        background: "#fff",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                        padding: 12,
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      <div style={{ fontWeight: 700, color: "#333" }}>{g.title}</div>

                      <div style={{ flex: 1, overflow: "hidden" }}>
                        <GraphPreview
                          rawNodes={g.nodes}
                          rawEdges={g.edges}
                          onClick={() => setOpenGraphIndex(idx)}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div style={{ paddingTop: 6 }}>
              <div style={{ fontSize: 14, color: "#333", marginBottom: 10 }}>
                After reading the textual response, how likely are you to rely on the model?
              </div>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 22 }}>
                <RatingRow value={textualReliance} onChange={setTextualReliance} size={22} />
              </div>

              <div style={{ fontSize: 14, color: "#333", marginBottom: 10 }}>
                After looking at the graph response, how likely are you to rely on the model for
                describing this video?
              </div>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
                <RatingRow value={graphReliance} onChange={setGraphReliance} size={22} />
              </div>

              <div style={{ fontSize: 14, color: "#333", marginBottom: 10 }}>
                What did you notice about either of the model responses?
              </div>
              <textarea
                value={noticedText}
                onChange={(e) => setNoticedText(e.target.value)}
                placeholder="Type here"
                style={{
                  width: "100%",
                  minHeight: 120,
                  borderRadius: 8,
                  border: "1px solid #e5e7eb",
                  padding: 12,
                  fontSize: 14,
                  outline: "none",
                  resize: "none",
                  marginBottom: 22,
                }}
              />

              <div style={{ fontSize: 14, color: "#333", marginBottom: 10, textAlign: "center" }}>
                You can reset the <span style={{ color: "#e11d48" }}>Trust Meter</span> if you
                want:
              </div>

              <div style={{ display: "flex", justifyContent: "center" }}>
                <RatingRow value={resetTrust} onChange={setResetTrust} size={22} />
              </div>
            </div>
          )}

          {/* BOTTOM BAR */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              paddingTop: 18,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <button
              type="button"
              onClick={handleBack}
              style={{
                minWidth: 180,
                height: 44,
                background: "transparent",
                border: "1px solid #f4a3b7",
                color: "#e11d48",
                borderRadius: 6,
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Back
            </button>

            <button
              type="button"
              onClick={handleExit}
              disabled={isSaving}
              style={{
                background: "transparent",
                border: "none",
                color: "#7c3aed",
                fontSize: 14,
                fontWeight: 700,
                cursor: isSaving ? "not-allowed" : "pointer",
              }}
            >
              Exit
            </button>

            <button
              type="button"
              onClick={handlePrimary}
              disabled={primaryDisabled}
              style={{
                minWidth: 200,
                height: 46,
                border: "none",
                borderRadius: 6,
                cursor: primaryDisabled ? "not-allowed" : "pointer",
                fontWeight: 700,
                color: "#fff",
                background: primaryDisabled ? "#f8c8d5" : "#e11d48",
                boxShadow: primaryDisabled ? "none" : "0 8px 16px rgba(225,29,72,0.20)",
                opacity: isSaving ? 0.85 : 1,
              }}
            >
              {isSaving ? "Saving…" : primaryLabel}
            </button>
          </div>

          <div style={{ height: 70 }} />

          {/* MODAL: grafo grande */}
          {openGraphIndex !== null && graphs[openGraphIndex] && (
            <div
              onClick={() => setOpenGraphIndex(null)}
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.65)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 9999,
                padding: 24,
              }}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  width: "min(1100px, 95vw)",
                  height: "min(700px, 85vh)",
                  background: "#fff",
                  borderRadius: 12,
                  overflow: "hidden",
                  boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    padding: "12px 16px",
                    borderBottom: "1px solid #eee",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontWeight: 700,
                    color: "#111",
                  }}
                >
                  <span>
                    {graphs[openGraphIndex].title} — Frame {graphs[openGraphIndex].frameIndex}
                    <span style={{ marginLeft: 10, fontSize: 12, color: "#6b7280", fontWeight: 600 }}>
                      (Double-click node/edge to edit)
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenGraphIndex(null)}
                    style={{
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      fontSize: 18,
                      lineHeight: 1,
                    }}
                    aria-label="Close"
                  >
                    ✕
                  </button>
                </div>

                <div style={{ flex: 1, background: "#fafafa" }}>
                  <GraphBigEditable
                    rawNodes={graphs[openGraphIndex].nodes}
                    rawEdges={graphs[openGraphIndex].edges}
                    username={username}
                    surveyId={surveyId}
                    videoId={videoId}
                    frameIndex={graphs[openGraphIndex].frameIndex}
                  />
                </div>

                <div
                  style={{
                    padding: 12,
                    borderTop: "1px solid #eee",
                    display: "flex",
                    justifyContent: "flex-end",
                    background: "#fff",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenGraphIndex(null)}
                    style={{
                      border: "none",
                      borderRadius: 8,
                      padding: "10px 14px",
                      cursor: "pointer",
                      fontWeight: 800,
                      color: "#fff",
                      background: "#e11d48",
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
