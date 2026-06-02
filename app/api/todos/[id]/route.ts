import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface Params {
  params: { id: string };
}

/** DFS cycle check: would adding edges from `nodeId` → `newDepIds` introduce a cycle? */
async function wouldCreateCycle(nodeId: number, newDepIds: number[]): Promise<boolean> {
  // Build adjacency map of existing graph (dependencies direction)
  const allTodos = await prisma.todo.findMany({
    include: { dependencies: { select: { id: true } } },
  });

  const adj = new Map<number, number[]>();
  for (const t of allTodos) {
    adj.set(t.id, t.dependencies.map((d) => d.id));
  }

  // Apply the proposed change
  const existing = adj.get(nodeId) ?? [];
  const merged = Array.from(new Set([...existing, ...newDepIds]));
  adj.set(nodeId, merged);

  // DFS from each newDepId — if we can reach `nodeId` through dependencies, it's a cycle
  for (const depId of newDepIds) {
    const visited = new Set<number>();
    const stack = [depId];
    while (stack.length > 0) {
      const current = stack.pop()!;
      if (current === nodeId) return true;
      if (visited.has(current)) continue;
      visited.add(current);
      for (const next of adj.get(current) ?? []) {
        stack.push(next);
      }
    }
  }

  return false;
}

export async function PATCH(request: Request, { params }: Params) {
  const id = parseInt(params.id);
  if (isNaN(id)) {
    return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { title, dueDate, estimatedDays, dependencyIds, completed } = body;

    const updateData: Record<string, unknown> = {};
    if (title !== undefined) updateData.title = title.trim();
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
    if (estimatedDays !== undefined) updateData.estimatedDays = Number(estimatedDays);
    if (completed !== undefined) updateData.completed = Boolean(completed);

    if (dependencyIds !== undefined) {
      const depIds: number[] = Array.isArray(dependencyIds)
        ? dependencyIds.map(Number).filter(Boolean)
        : [];

      // Cycle check
      if (depIds.length > 0) {
        const hasCycle = await wouldCreateCycle(id, depIds);
        if (hasCycle) {
          return NextResponse.json(
            { error: 'Adding these dependencies would create a circular dependency.' },
            { status: 400 }
          );
        }
      }

      updateData.dependencies = { set: depIds.map((depId) => ({ id: depId })) };
    }

    const todo = await prisma.todo.update({
      where: { id },
      data: updateData,
      include: { dependencies: { select: { id: true } } },
    });

    return NextResponse.json(todo);
  } catch {
    return NextResponse.json({ error: 'Error updating todo' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const id = parseInt(params.id);
  if (isNaN(id)) {
    return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
  }

  try {
    // Remove this task from any dependents first (SQLite doesn't cascade m2m)
    await prisma.todo.update({
      where: { id },
      data: { dependencies: { set: [] }, dependents: { set: [] } },
    });

    await prisma.todo.delete({ where: { id } });
    return NextResponse.json({ message: 'Todo deleted' }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Error deleting todo' }, { status: 500 });
  }
}
