"use client";
import { useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Node,
  Edge,
  BackgroundVariant,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { TodoItem } from "../types";
import { ScheduledTask } from "../../lib/scheduling";

interface Props {
  todos: TodoItem[];
  schedule: Map<number, ScheduledTask>;
}

const NODE_W = 190;
const NODE_H = 60;
const H_GAP = 56;
const V_GAP = 32;

function buildLayout(todos: TodoItem[], schedule: Map<number, ScheduledTask>) {
  if (todos.length === 0) return { nodes: [], edges: [] };

  const columns = new Map<number, number[]>();
  for (const todo of todos) {
    const s = schedule.get(todo.id);
    const col = s ? s.earliestStartDays : 0;
    if (!columns.has(col)) columns.set(col, []);
    columns.get(col)!.push(todo.id);
  }

  const sortedCols = [...columns.keys()].sort((a, b) => a - b);
  const colIndex = new Map(sortedCols.map((c, i) => [c, i]));
  const nodes: Node[] = [];
  const colCounts = new Map<number, number>();

  for (const todo of todos) {
    const s = schedule.get(todo.id);
    const col = s ? s.earliestStartDays : 0;
    const ci = colIndex.get(col) ?? 0;
    const row = colCounts.get(ci) ?? 0;
    colCounts.set(ci, row + 1);
    const onCritical = s?.onCriticalPath ?? false;

    nodes.push({
      id: String(todo.id),
      position: { x: ci * (NODE_W + H_GAP), y: row * (NODE_H + V_GAP) },
      data: { label: todo.title },
      style: {
        width: NODE_W,
        height: NODE_H,
        background: onCritical ? "rgba(251,191,36,0.08)" : "#292524",
        border: `1px solid ${onCritical ? "rgba(251,191,36,0.3)" : "#3f3a36"}`,
        borderLeft: onCritical ? "3px solid #fbbf24" : undefined,
        borderRadius: "10px",
        color: onCritical ? "#fbbf24" : "#d6d3d1",
        fontFamily: "'Instrument Sans', system-ui, sans-serif",
        fontSize: "11px",
        fontWeight: 500,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center" as const,
        padding: "6px 12px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
        whiteSpace: "normal" as const,
        overflow: "hidden",
        lineHeight: 1.35,
        cursor: "default",
      },
    });
  }

  const criticalIds = new Set(
    [...schedule.values()].filter((s) => s.onCriticalPath).map((s) => s.id)
  );

  const edges: Edge[] = [];
  for (const todo of todos) {
    for (const dep of todo.dependencies) {
      const isCritical = criticalIds.has(todo.id) && criticalIds.has(dep.id);
      edges.push({
        id: `${dep.id}-${todo.id}`,
        source: String(dep.id),
        target: String(todo.id),
        className: isCritical ? "critical" : "",
        markerEnd: { type: MarkerType.ArrowClosed, color: isCritical ? "#fbbf24" : "#57534e", width: 12, height: 12 },
        style: { stroke: isCritical ? "#fbbf24" : "#57534e", strokeWidth: isCritical ? 2 : 1.5 },
        animated: isCritical,
      });
    }
  }

  return { nodes, edges };
}

export default function DependencyGraph({ todos, schedule }: Props) {
  const { nodes, edges } = useMemo(() => buildLayout(todos, schedule), [todos, schedule]);
  const hasDeps = todos.some((t) => t.dependencies.length > 0);

  if (!hasDeps) {
    return (
      <div className="card flex items-center justify-center h-48 anim-fadeUp anim-d4">
        <p className="text-[var(--ink-3)] text-sm text-center">
          No dependencies yet.<br />
          <span className="text-xs opacity-50">Add tasks with dependencies to see the graph.</span>
        </p>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden anim-fadeUp anim-d4" style={{ height: 420 }}>
      <ReactFlow
        nodes={nodes} edges={edges} fitView fitViewOptions={{ padding: 0.3 }}
        nodesDraggable={false} nodesConnectable={false} elementsSelectable={false}
        panOnScroll minZoom={0.3} maxZoom={2}
        style={{ background: "#1c1917" }}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={0.7} color="#3f3a36" />
        <Controls />
      </ReactFlow>
    </div>
  );
}
