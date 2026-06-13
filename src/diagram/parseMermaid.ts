// ============================================================
// Mermaid flowchart 子集解析器
// ------------------------------------------------------------
// 支持:
//   方向:   flowchart TD | graph LR | TB/BT/RL ...
//   节点:   id[矩形]  id(圆角)  id([胶囊])  id((圆))  id{菱形}
//   连线:   a --> b   a --- b   a -->|标签| b
//   标签:   <br/> / <br> 转为换行；支持引号包裹
//   注释:   %% 开头整行忽略
// 一行可链式: a --> b --> c
// ============================================================

import type { Direction, DiagramEdge, DiagramNode, Graph, NodeShape } from "./types";

const DIRECTIONS: Direction[] = ["TD", "TB", "LR", "RL", "BT"];

// -- 单个节点 token 解析: 取出 id / 形状 / 标签 -----------------
function parseNodeToken(raw: string): { id: string; def?: { label: string; shape: NodeShape } } {
  const token = raw.trim();
  const m = token.match(/^([A-Za-z0-9_]+)\s*(.*)$/);
  if (!m) return { id: token };
  const id = m[1];
  const rest = m[2];
  if (!rest) return { id };

  // 形状括号匹配 (顺序很重要: 长括号优先)
  const shapes: Array<[string, string, NodeShape]> = [
    ["([", "])", "stadium"],
    ["((", "))", "circle"],
    ["[", "]", "rect"],
    ["(", ")", "round"],
    ["{", "}", "diamond"],
  ];
  for (const [open, close, shape] of shapes) {
    if (rest.startsWith(open) && rest.endsWith(close)) {
      let label = rest.slice(open.length, rest.length - close.length);
      label = cleanLabel(label);
      return { id, def: { label, shape } };
    }
  }
  return { id };
}

function cleanLabel(s: string): string {
  return s
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/^["']|["']$/g, "")
    .trim();
}

// -- 把一行按连线运算符切成 [节点, 边标签, 节点, ...] -----------
const EDGE_RE = /\s*(-->|---|-\.->|==>|--)\s*(?:\|([^|]*)\|)?\s*/g;

interface LineParse {
  segments: string[];
  edgeLabels: (string | undefined)[];
}

function splitEdges(line: string): LineParse {
  const segments: string[] = [];
  const edgeLabels: (string | undefined)[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  EDGE_RE.lastIndex = 0;
  while ((match = EDGE_RE.exec(line)) !== null) {
    segments.push(line.slice(lastIndex, match.index));
    edgeLabels.push(match[2] ? cleanLabel(match[2]) : undefined);
    lastIndex = EDGE_RE.lastIndex;
  }
  segments.push(line.slice(lastIndex));
  return { segments, edgeLabels };
}

export function parseMermaid(source: string): Graph {
  const nodes = new Map<string, DiagramNode>();
  const edges: DiagramEdge[] = [];
  let direction: Direction = "TD";

  const ensureNode = (parsed: ReturnType<typeof parseNodeToken>) => {
    const { id, def } = parsed;
    if (!id) return;
    const existing = nodes.get(id);
    if (def) {
      // 有定义则覆盖标签与形状
      nodes.set(id, { id, label: def.label, shape: def.shape });
    } else if (!existing) {
      // 仅引用且未定义过 → 用 id 作默认标签
      nodes.set(id, { id, label: id, shape: "rect" });
    }
  };

  const lines = source
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("%%"));

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    // 第一行声明方向
    if (i === 0) {
      const dirMatch = line.match(/^(?:flowchart|graph)\s+([A-Za-z]{2})/i);
      if (dirMatch) {
        const d = dirMatch[1].toUpperCase() as Direction;
        if (DIRECTIONS.includes(d)) direction = d === "TB" ? "TD" : d;
        continue;
      }
    }

    // 去掉行尾分号
    line = line.replace(/;$/, "");
    if (!line) continue;

    const { segments, edgeLabels } = splitEdges(line);
    const parsedNodes = segments.map(parseNodeToken).filter((p) => p.id);
    parsedNodes.forEach(ensureNode);

    // 相邻节点之间建边
    for (let k = 0; k < parsedNodes.length - 1; k++) {
      edges.push({
        from: parsedNodes[k].id,
        to: parsedNodes[k + 1].id,
        label: edgeLabels[k],
      });
    }
  }

  return { direction, nodes: Array.from(nodes.values()), edges };
}
