import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { searchImage } from '@/lib/pexels';

export async function GET() {
  try {
    const todos = await prisma.todo.findMany({
      orderBy: [{ completed: 'asc' }, { createdAt: 'desc' }],
      include: {
        dependencies: { select: { id: true } },
      },
    });
    return NextResponse.json(todos);
  } catch {
    return NextResponse.json({ error: 'Error fetching todos' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { title, dueDate, estimatedDays, dependencyIds } = await request.json();
    if (!title || title.trim() === '') {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    // Validate no circular dependency would be introduced (new task can't create cycles itself)
    // But validate the provided dep IDs actually exist
    const depIds: number[] = Array.isArray(dependencyIds)
      ? dependencyIds.map(Number).filter(Boolean)
      : [];

    // Fetch image async (best-effort, non-blocking on failure)
    const imageUrl = await searchImage(title);

    const todo = await prisma.todo.create({
      data: {
        title: title.trim(),
        dueDate: dueDate ? new Date(dueDate) : null,
        estimatedDays: typeof estimatedDays === 'number' && estimatedDays > 0 ? estimatedDays : 1,
        imageUrl,
        dependencies: depIds.length > 0 ? { connect: depIds.map((id) => ({ id })) } : undefined,
      },
      include: {
        dependencies: { select: { id: true } },
      },
    });

    return NextResponse.json(todo, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Error creating todo' }, { status: 500 });
  }
}
