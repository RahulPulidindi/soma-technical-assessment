export interface TodoNode {
  id: number;
  estimatedDays: number;
  dueDate?: string | null;
  dependencies: { id: number }[];
}

export interface ScheduledTask {
  id: number;
  earliestStartDays: number; // days from today
  earliestFinishDays: number;
  onCriticalPath: boolean;
  topoOrder: number;
}

/**
 * Kahn's topological sort. Returns sorted order or throws if a cycle exists.
 */
function topoSort(tasks: TodoNode[]): number[] {
  const inDegree = new Map<number, number>();
  const adj = new Map<number, number[]>(); // id → dependents (reverse edges)

  for (const t of tasks) {
    if (!inDegree.has(t.id)) inDegree.set(t.id, 0);
    if (!adj.has(t.id)) adj.set(t.id, []);
    for (const dep of t.dependencies) {
      inDegree.set(t.id, (inDegree.get(t.id) ?? 0) + 1);
      if (!adj.has(dep.id)) adj.set(dep.id, []);
      adj.get(dep.id)!.push(t.id);
    }
  }

  const queue: number[] = [];
  for (const [id, deg] of inDegree) {
    if (deg === 0) queue.push(id);
  }

  const order: number[] = [];
  while (queue.length > 0) {
    const node = queue.shift()!;
    order.push(node);
    for (const next of adj.get(node) ?? []) {
      const deg = (inDegree.get(next) ?? 0) - 1;
      inDegree.set(next, deg);
      if (deg === 0) queue.push(next);
    }
  }

  if (order.length !== tasks.length) {
    throw new Error('Cycle detected');
  }
  return order;
}

/**
 * Compute scheduling metadata for every task:
 * - earliestStartDays: days from today before this task can start
 * - onCriticalPath: part of the longest-duration chain
 */
export function computeSchedule(tasks: TodoNode[]): Map<number, ScheduledTask> {
  if (tasks.length === 0) return new Map();

  const taskMap = new Map(tasks.map((t) => [t.id, t]));
  let order: number[];
  try {
    order = topoSort(tasks);
  } catch {
    // If there's a cycle (shouldn't happen if API enforces it), fall back to no scheduling
    return new Map(
      tasks.map((t, i) => [
        t.id,
        { id: t.id, earliestStartDays: 0, earliestFinishDays: t.estimatedDays, onCriticalPath: false, topoOrder: i },
      ])
    );
  }

  // Forward pass: compute earliest start & finish offsets
  const earliest = new Map<number, { start: number; finish: number }>();
  for (const id of order) {
    const task = taskMap.get(id)!;
    const start = task.dependencies.length === 0
      ? 0
      : Math.max(...task.dependencies.map((d) => earliest.get(d.id)?.finish ?? 0));
    earliest.set(id, { start, finish: start + task.estimatedDays });
  }

  // Find the overall project finish (max finish)
  const projectFinish = Math.max(...[...earliest.values()].map((v) => v.finish));

  // Backward pass: latest start & finish
  const latest = new Map<number, { start: number; finish: number }>();
  // Build reverse adjacency
  const predecessors = new Map<number, number[]>();
  for (const task of tasks) {
    for (const dep of task.dependencies) {
      if (!predecessors.has(task.id)) predecessors.set(task.id, []);
      predecessors.get(task.id)!.push(dep.id);
    }
  }
  // Identify "sinks" (no dependents in our set)
  const hasDependents = new Set<number>();
  for (const task of tasks) {
    for (const dep of task.dependencies) hasDependents.add(dep.id);
  }

  for (const id of [...order].reverse()) {
    const task = taskMap.get(id)!;
    const isDependedOn = hasDependents.has(id);
    if (!isDependedOn) {
      latest.set(id, { start: projectFinish - task.estimatedDays, finish: projectFinish });
    } else {
      // Find the minimum latest start among tasks that depend on this one
      const dependentTasks = tasks.filter((t) => t.dependencies.some((d) => d.id === id));
      const lf = Math.min(...dependentTasks.map((t) => latest.get(t.id)?.start ?? projectFinish));
      latest.set(id, { start: lf - task.estimatedDays, finish: lf });
    }
  }

  // A task is on the critical path when its total float == 0
  const result = new Map<number, ScheduledTask>();
  for (let i = 0; i < order.length; i++) {
    const id = order[i];
    const task = taskMap.get(id)!;
    const e = earliest.get(id)!;
    const l = latest.get(id)!;
    const float = l.start - e.start;
    result.set(id, {
      id,
      earliestStartDays: e.start,
      earliestFinishDays: e.finish,
      onCriticalPath: float === 0,
      topoOrder: i,
    });
  }
  return result;
}

/** Add N days to a date, returning a new Date */
export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}
