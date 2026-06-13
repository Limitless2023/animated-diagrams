// ============================================================
// 图数据模型 — DSL 解析与布局共用的类型
// ============================================================

export type NodeShape = "rect" | "round" | "stadium" | "diamond" | "circle";
export type Direction = "TD" | "TB" | "LR" | "RL" | "BT";

export interface DiagramNode {
  id: string;
  label: string; // 可含 \n 换行
  shape: NodeShape;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
}

export interface Graph {
  direction: Direction;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

// -- 布局后的结果 (含坐标) -----------------------------------
export interface Point {
  x: number;
  y: number;
}

export interface LaidOutNode extends DiagramNode {
  x: number; // 中心点
  y: number;
  width: number;
  height: number;
}

export interface LaidOutEdge extends DiagramEdge {
  points: Point[]; // 折线路径点 (dagre 输出)
}

export interface Layout {
  nodes: LaidOutNode[];
  edges: LaidOutEdge[];
  width: number;
  height: number;
  revealOrder: string[]; // 节点入场顺序 (按 rank)
}
