"use client";
import { useState, useEffect, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import { TodoItem } from "./types";
import { computeSchedule } from "../lib/scheduling";
import TaskForm from "./components/TaskForm";
import TaskCard from "./components/TaskCard";

const DependencyGraph = dynamic(() => import("./components/DependencyGraph"), {
  ssr: false,
  loading: () => (
    <div className="card flex items-center justify-center h-48">
      <div className="skeleton w-28 h-3 rounded" />
    </div>
  ),
});

export default function Home() {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"tasks" | "graph">("tasks");

  const fetchTodos = useCallback(async () => {
    try {
      const res = await fetch("/api/todos");
      const data = await res.json();
      setTodos(Array.isArray(data) ? data : []);
    } catch { /* silent */ } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchTodos(); }, [fetchTodos]);

  const schedule = useMemo(() => computeSchedule(todos), [todos]);

  const handleDelete = async (id: number) => {
    try {
      await fetch(`/api/todos/${id}`, { method: "DELETE" });
      fetchTodos();
    } catch { /* silent */ }
  };

  const criticalCount = [...schedule.values()].filter((s) => s.onCriticalPath).length;
  const overdueCount = todos.filter((t) => t.dueDate && new Date(t.dueDate) < new Date()).length;

  return (
    <div className="min-h-screen py-10 px-5 md:px-10">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <header className="mb-8 anim-fadeUp">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)]">
            Task Planner
          </h1>
          <p className="text-[var(--ink-3)] text-sm mt-1">
            Plan smarter. See what blocks what, and what to do first.
          </p>
        </header>

        {/* Stats */}
        {todos.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-7 anim-fadeUp anim-d1">
            <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] bg-[var(--surface)] border border-[var(--border)] rounded-full px-3.5 py-1.5">
              <span className="font-mono font-semibold text-[var(--ink)]">{todos.length}</span> tasks
            </div>
            {criticalCount > 0 && (
              <div className="flex items-center gap-2 text-xs text-[var(--amber)] bg-[var(--amber-bg)] border border-[rgba(251,191,36,0.2)] rounded-full px-3.5 py-1.5">
                <span className="font-mono font-semibold">{criticalCount}</span> critical
              </div>
            )}
            {overdueCount > 0 && (
              <div className="flex items-center gap-2 text-xs text-[var(--red)] bg-[var(--red-bg)] border border-[rgba(239,68,68,0.2)] rounded-full px-3.5 py-1.5">
                <span className="font-mono font-semibold">{overdueCount}</span> overdue
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-7 items-start">

          {/* Form */}
          <aside className="lg:sticky lg:top-8">
            <TaskForm todos={todos} onCreated={fetchTodos} />
          </aside>

          {/* Content */}
          <main>
            <div className="flex gap-1 mb-5 anim-fadeUp anim-d2">
              {(["tasks", "graph"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`btn text-sm px-4 py-2 ${
                    activeTab === tab ? "btn-primary" : "btn-ghost"
                  }`}
                >
                  {tab === "tasks" ? `Tasks (${todos.length})` : "Dependencies"}
                </button>
              ))}
            </div>

            {activeTab === "tasks" && (
              <>
                {loading && (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => <div key={i} className="card h-32 skeleton" />)}
                  </div>
                )}
                {!loading && todos.length === 0 && (
                  <div className="card flex flex-col items-center justify-center h-48 anim-fadeUp">
                    <p className="text-[var(--ink-3)] text-sm">No tasks yet</p>
                    <p className="text-[var(--ink-3)] text-xs mt-1 opacity-50">Add one to get started.</p>
                  </div>
                )}
                {!loading && todos.length > 0 && (
                  <ul className="space-y-3">
                    {todos.map((todo, index) => (
                      <TaskCard
                        key={todo.id}
                        todo={todo}
                        scheduled={schedule.get(todo.id)}
                        allTodos={todos}
                        onDelete={handleDelete}
                        index={index}
                      />
                    ))}
                  </ul>
                )}
              </>
            )}

            {activeTab === "graph" && (
              <DependencyGraph todos={todos} schedule={schedule} />
            )}
          </main>
        </div>

        <footer className="mt-16 pt-5 border-t border-[var(--border)]">
          <p className="text-[var(--ink-3)] text-[0.6875rem] opacity-30 text-center">
            Soma Capital Technical Assessment
          </p>
        </footer>
      </div>
    </div>
  );
}
