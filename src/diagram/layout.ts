// ============================================================
// 自动布局 — 用 dagre 做分层有向图布局
// ------------------------------------------------------------
// 输出每个节点的中心坐标 / 尺寸，每条边的折线点，
// 以及入场顺序 revealOrder (按主轴 rank 排序)。
// ============================================================

import dagre from "@dagrejs/dagre";
import type { Graph, Layout, LaidOutEdge, LaidOutNode, NodeShape } from "./types";

const BASE_FONT = 22; // 与各主题 fontSize 一致 (布局与皮肤无关)
const CHAR_W = 12; // 单字符近似宽 (px @ fontSize 22 mono)
const PAD_X = 40;
const PAD_Y = 30;

// -- 估算节点尺寸 (按标签行数/最长行) --------------------------
function measure(label: string, shape: NodeShape): { width: number; height: number } {
  const lines = label.split("\n");
  const maxChars = Math.max(1, ...lines.map((l) => l.length));
  let width = Math.max(96, maxChars * CHAR_W + PAD_X);
  let height = Math.max(56, lines.length * (BASE_FONT + 8) + PAD_Y);

  if (shape === "diamond") {
    width = width * 1.45 + 20;
    height = height * 1.7 + 10;
  } else if (shape === "circle") {
    const d = Math.max(width, height) + 10;
    width = d;
    height = d;
  } else if (shape === "stadium") {
    width += 24;
  }
  return { width: Math.round(width), height: Math.round(height) };
}

export function layoutGraph(graph: Graph): Layout {
  const g = new dagre.graphlib.Graph();
  g.setGraph({
    rankdir: graph.direction === "TD" ? "TB" : graph.direction,
    nodesep: 70,
    ranksep: 90,
    marginx: 40,
    marginy: 40,
  });
  g.setDefaultEdgeLabel(() => ({}));

  for (const node of graph.nodes) {
    const { width, height } = measure(node.label, node.shape);
    g.setNode(node.id, { width, height });
  }
  for (const edge of graph.edges) {
    g.setEdge(edge.from, edge.to);
  }

  dagre.layout(g);

  const nodes: LaidOutNode[] = graph.nodes.map((node) => {
    const n = g.node(node.id);
    return { ...node, x: n.x, y: n.y, width: n.width, height: n.height };
  });

  const edges: LaidOutEdge[] = graph.edges.map((edge) => {
    const e = g.edge(edge.from, edge.to);
    return { ...edge, points: e?.points ?? [] };
  });

  const { width, height } = g.graph();

  // 入场顺序: 沿主轴排序 (TD/BT 看 y, LR/RL 看 x)，次轴做 tie-break
  const horizontal = graph.direction === "LR" || graph.direction === "RL";
  const revealOrder = [...nodes]
    .sort((a, b) => {
      const pa = horizontal ? a.x : a.y;
      const pb = horizontal ? b.x : b.y;
      if (Math.abs(pa - pb) > 8) return pa - pb;
      return (horizontal ? a.y : a.x) - (horizontal ? b.y : b.x);
    })
    .map((n) => n.id);

  return {
    nodes,
    edges,
    width: width ?? 800,
    height: height ?? 600,
    revealOrder,
  };
}
