import { useEffect, useState } from "react";
import {
  Check,
  Download,
  FileUp,
  Maximize2,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Shuffle,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import GraphCanvas from "./GraphCanvas";
import { autoArrange } from "./layoutGraph";
import { generateRandomNetwork, validateNetwork } from "./networkTools";
import "./history.css";

const positions = [
  [20, 50],
  [50, 22],
  [50, 78],
  [80, 50],
  [28, 80],
  [74, 20],
];
function Button({ children, variant = "primary", icon, ...props }) {
  return (
    <button className={`button ${variant}`} {...props}>
      {icon}
      {children}
    </button>
  );
}

export default function NetworkBuilder({ network, dispatch, onRun }) {
  const [nodeName, setNodeName] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [weight, setWeight] = useState("");
  const [message, setMessage] = useState("");
  const [randomCount, setRandomCount] = useState(
    Math.max(4, Math.min(50, network.nodes.length || 6)),
  );
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [fitToken, setFitToken] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  const notify = (text) => {
    setToast(text);
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(""), 2400);
  };
  const arrange = (
    sourceNodes = network.nodes,
    sourceEdges = network.edges,
  ) => {
    if (sourceNodes.length < 2) return;
    setBusy(true);
    window.setTimeout(() => {
      dispatch({
        type: "layout",
        nodes: autoArrange(sourceNodes, sourceEdges),
      });
      setFitToken((value) => value + 1);
      setBusy(false);
      notify("Auto-arrange complete.");
    }, 30);
  };
  const addNode = (event) => {
    event.preventDefault();
    if (network.nodes.length >= 50)
      return setMessage(
        "50 nodes is the practical limit for a readable demo - consider grouping into a smaller representative network instead.",
      );
    const label =
      nodeName.trim() ||
      (network.nodes.length < 26
        ? String.fromCharCode(65 + network.nodes.length)
        : `N${network.nodes.length - 25}`);
    if (
      network.nodes.some(
        (node) => node.label.toLowerCase() === label.toLowerCase(),
      )
    )
      return setMessage("Use a unique node label.");
    const index = network.nodes.length;
    const pos =
      index < positions.length
        ? positions[index]
        : [
            50 + Math.cos(index) * 38 * (index / positions.length),
            50 + Math.sin(index) * 38 * (index / positions.length),
          ];
    dispatch({
      type: "addNode",
      node: { id: `node-${Date.now()}`, label, x: pos[0], y: pos[1] },
    });
    setNodeName("");
    setMessage("Node added.");
  };
  const addEdge = (event) => {
    event.preventDefault();
    const cost = Number(weight);
    if (!from || !to || from === to)
      return setMessage("Choose two different nodes.");
    if (!Number.isFinite(cost) || cost <= 0)
      return setMessage("Weight must be a positive number.");
    if (
      network.edges.some(
        (edge) =>
          (edge.from === from && edge.to === to) ||
          (edge.from === to && edge.to === from),
      )
    )
      return setMessage("That connection already exists.");
    dispatch({
      type: "addEdge",
      edge: { id: `edge-${Date.now()}`, from, to, weight: cost },
    });
    setFrom("");
    setTo("");
    setWeight("");
    setMessage("Connection added.");
  };
  const generate = () => {
    if (
      !window.confirm(
        `Replace the current network with a connected ${randomCount}-node network?`,
      )
    )
      return;
    const next = generateRandomNetwork(randomCount);
    dispatch({ type: "load", value: next });
    arrange(next.nodes, next.edges);
    setMessage("Random connected network generated.");
  };
  const exportNetwork = () => {
    const blob = new Blob(
      [JSON.stringify({ nodes: network.nodes, edges: network.edges }, null, 2)],
      { type: "application/json" },
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "network-export.json";
    link.click();
    URL.revokeObjectURL(link.href);
    notify("Export complete.");
  };
  const importNetwork = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const value = JSON.parse(reader.result);
        const error = validateNetwork(value);
        if (error) {
          setMessage(`Import failed: ${error}`);
          notify("Import failed.");
        } else {
          const nodes = autoArrange(value.nodes, value.edges);
          dispatch({ type: "load", value: { ...value, nodes } });
          setFitToken((token) => token + 1);
          setMessage("Network imported.");
          notify("Import complete.");
        }
      } catch {
        setMessage("Import failed: choose a valid JSON file.");
        notify("Import failed.");
      }
      event.target.value = "";
    };
    reader.readAsText(file);
  };
  const saveHistory = () => {
    const label = window.prompt("Label this network:")?.trim();
    if (!label) return;
    dispatch({ type: "saveToHistory", label: label.slice(0, 60) });
    notify("Network saved to history.");
  };
  const names = Object.fromEntries(
    network.nodes.map((node) => [node.id, node.label]),
  );
  const historyEntries = network.history || [];
  const historyPanel = (
    <div className="panel history-panel">
      <div className="panel-header">
        <div>
          <span className="panel-kicker">Saved networks</span>
          <h3>History</h3>
        </div>
        <span className="history-count">{historyEntries.length} / 10</span>
      </div>
      {historyEntries.length ? (
        <div className="history-list">
          {historyEntries.map((entry) => (
            <div className="history-row" key={entry.id}>
              <div className="history-details">
                <strong>{entry.label}</strong>
                <span>{new Date(entry.savedAt).toLocaleString()}</span>
                <small>
                  {entry.nodes.length} nodes / {entry.edges.length} edges
                </small>
              </div>
              <div className="history-actions">
                <Button
                  variant="soft"
                  onClick={() => {
                    dispatch({ type: "loadFromHistory", id: entry.id });
                    setFitToken((token) => token + 1);
                    notify("Network loaded from history.");
                  }}
                >
                  Load
                </Button>
                <button
                  className="history-delete"
                  aria-label={`Delete ${entry.label} from history`}
                  onClick={() =>
                    dispatch({ type: "deleteFromHistory", id: entry.id })
                  }
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="history-empty">Save a network to see it here.</p>
      )}
    </div>
  );
  const graph = (
    <div
      className={`panel graph-panel ${fullscreen ? "graph-fullscreen" : ""}`}
    >
      <div className="panel-header">
        <div>
          <span className="panel-kicker">Network preview</span>
          <h3>
            {network.nodes.length} nodes / {network.edges.length} edges
          </h3>
        </div>
        <div className="graph-actions">
          <Button
            variant="ghost"
            onClick={() => arrange()}
            icon={<Shuffle size={15} />}
          >
            Auto-arrange
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              if (window.confirm("Clear this network?"))
                dispatch({ type: "reset" });
            }}
            icon={<RotateCcw size={15} />}
          >
            Reset
          </Button>
          {fullscreen ? (
            <Button
              variant="ghost"
              onClick={() => setFullscreen(false)}
              icon={<X size={15} />}
            >
              Exit Fullscreen
            </Button>
          ) : (
            <Button
              variant="ghost"
              onClick={() => {
                setFullscreen(true);
                setFitToken((value) => value + 1);
              }}
              icon={<Maximize2 size={15} />}
            >
              Fullscreen
            </Button>
          )}
        </div>
      </div>
      {busy ? (
        <div className="graph-skeleton">
          <span />
          <span />
          <span />
        </div>
      ) : (
        <GraphCanvas
          network={network}
          fitToken={fitToken}
          showControls
          onToast={notify}
          onMove={(id, x, y) => dispatch({ type: "moveNode", id, x, y })}
        />
      )}
      <p className="graph-hint">
        Drag nodes to reposition. Drag the background or use the controls to
        navigate.
      </p>
    </div>
  );
  return (
    <section className="page-section">
      <div className="readable-heading">
        <p className="eyebrow">02 / Build your network</p>
        <h2>Make the map yours.</h2>
        <p className="section-copy">
          Start with nodes, add connections, or generate a connected practice
          network.
        </p>
      </div>
      <div className="builder-toolbar">
        <div className="random-tool">
          <label>
            Random nodes{" "}
            <input
              type="number"
              min="4"
              max="50"
              value={randomCount}
              onChange={(event) =>
                setRandomCount(
                  Math.max(4, Math.min(50, Number(event.target.value) || 4)),
                )
              }
            />
          </label>
          <Button
            variant="soft"
            onClick={generate}
            icon={<Shuffle size={15} />}
          >
            Generate Random Network
          </Button>
        </div>
        <div className="toolbar-actions">
          <Button
            variant="outline"
            onClick={() => document.getElementById("network-import").click()}
            icon={<FileUp size={15} />}
          >
            Import
          </Button>
          <input
            id="network-import"
            type="file"
            accept="application/json,.json"
            hidden
            onChange={importNetwork}
          />
          <Button
            variant="outline"
            onClick={exportNetwork}
            icon={<Download size={15} />}
          >
            Export
          </Button>
          <Button
            variant="outline"
            onClick={saveHistory}
            icon={<Save size={15} />}
          >
            Save current network
          </Button>
          <Button
            variant="ghost"
            disabled={!network.past?.length}
            onClick={() => dispatch({ type: "undo" })}
            icon={<Undo2 size={15} />}
          >
            Undo
          </Button>
          <Button
            variant="ghost"
            disabled={!network.future?.length}
            onClick={() => dispatch({ type: "redo" })}
            icon={<Redo2 size={15} />}
          >
            Redo
          </Button>
          <small className="shortcut-hint">Ctrl+Z / Ctrl+Shift+Z</small>
        </div>
      </div>
      {historyPanel}
      <div className="builder-layout">
        {fullscreen ? (
          graph
        ) : (
          <>
            {graph}
            <div className="builder-controls">
              <div className="panel form-panel">
                <div className="panel-kicker">Add a node</div>
                <form onSubmit={addNode}>
                  <label>
                    Node label <span>optional</span>
                  </label>
                  <div className="input-row">
                    <input
                      value={nodeName}
                      onChange={(event) => setNodeName(event.target.value)}
                      placeholder="Auto label"
                    />
                    <Button type="submit" icon={<Plus size={16} />}>
                      Add
                    </Button>
                  </div>
                </form>
              </div>
              <div className="panel form-panel">
                <div className="panel-kicker">Add a connection</div>
                <form onSubmit={addEdge}>
                  <div className="form-grid">
                    <label>
                      From
                      <select
                        value={from}
                        onChange={(event) => setFrom(event.target.value)}
                      >
                        <option value="">Choose</option>
                        {network.nodes.map((node) => (
                          <option key={node.id} value={node.id}>
                            {node.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      To
                      <select
                        value={to}
                        onChange={(event) => setTo(event.target.value)}
                      >
                        <option value="">Choose</option>
                        {network.nodes.map((node) => (
                          <option key={node.id} value={node.id}>
                            {node.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label>
                    Weight / cost
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={weight}
                      onChange={(event) => setWeight(event.target.value)}
                      placeholder="e.g. 4"
                    />
                  </label>
                  <Button type="submit" icon={<Plus size={16} />}>
                    Add connection
                  </Button>
                </form>
              </div>
              {message && (
                <div className="form-message">
                  <Check size={15} />
                  {message}
                </div>
              )}
            </div>
          </>
        )}
      </div>
      <div className="network-list">
        <div>
          <span className="panel-kicker">Current connections</span>
          <h3>Edges in your network</h3>
        </div>
        {network.edges.length === 0 ? (
          <p className="empty-state">
            No connections yet. Add at least two nodes to begin.
          </p>
        ) : (
          <div className="edge-list">
            {network.edges.map((edge) => (
              <div className="edge-row" key={edge.id}>
                <span className="edge-badge">
                  {names[edge.from]}-{names[edge.to]}
                </span>
                <strong>{edge.weight}</strong>
                <button
                  aria-label="Delete connection"
                  onClick={() => dispatch({ type: "deleteEdge", id: edge.id })}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
        <Button
          variant="outline wide"
          disabled={network.nodes.length < 2 || network.edges.length === 0}
          onClick={onRun}
        >
          Ready to run
        </Button>
      </div>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </section>
  );
}
