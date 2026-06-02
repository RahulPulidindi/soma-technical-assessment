"use client";
import { useState, FormEvent, useEffect, useRef } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { TodoItem } from "../types";

interface Props {
  todos: TodoItem[];
  onCreated: () => void;
}

export default function TaskForm({ todos, onCreated }: Props) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [estimatedDays, setEstimatedDays] = useState(1);
  const [dependencyIds, setDependencyIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        formRef.current?.requestSubmit();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const toggleDep = (id: number) => {
    setDependencyIds((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          dueDate: dueDate ? dueDate.toISOString() : null,
          estimatedDays,
          dependencyIds,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Failed to create task.");
        return;
      }
      setTitle("");
      setDueDate(null);
      setEstimatedDays(1);
      setDependencyIds([]);
      onCreated();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="card p-5 anim-fadeUp anim-d1 space-y-4">
      <p className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wide">
        New task
      </p>

      <input
        className="app-input"
        placeholder="What needs to be done?"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={loading}
        required
      />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[0.6875rem] font-medium text-[var(--ink-3)] mb-1 uppercase tracking-wide">
            Due date
          </label>
          <DatePicker
            selected={dueDate}
            onChange={(date: Date | null) => setDueDate(date)}
            placeholderText="Pick a date"
            dateFormat="MMM d, yyyy"
            minDate={new Date()}
            disabled={loading}
            popperPlacement="bottom-start"
          />
        </div>
        <div>
          <label className="block text-[0.6875rem] font-medium text-[var(--ink-3)] mb-1 uppercase tracking-wide">
            Duration (days)
          </label>
          <input
            type="number"
            className="app-input"
            min={1}
            max={365}
            value={estimatedDays}
            onChange={(e) => setEstimatedDays(Math.max(1, parseInt(e.target.value) || 1))}
            disabled={loading}
          />
        </div>
      </div>

      {todos.length > 0 && (
        <div>
          <label className="block text-[0.6875rem] font-medium text-[var(--ink-3)] mb-2 uppercase tracking-wide">
            Depends on
          </label>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
            {todos.map((t) => {
              const selected = dependencyIds.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleDep(t.id)}
                  className={`tag cursor-pointer transition-colors ${
                    selected ? "tag-active" : "tag-default hover:border-[var(--border-2)]"
                  }`}
                >
                  {selected && (
                    <svg className="w-3 h-3 mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  {t.title.length > 18 ? t.title.slice(0, 18) + "..." : t.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {error && <p className="text-[var(--red)] text-xs">{error}</p>}

      <button
        type="submit"
        disabled={loading || !title.trim()}
        className="btn btn-primary w-full flex items-center justify-center gap-2"
      >
        <span>{loading ? "Creating..." : "Add Task"}</span>
        {!loading && (
          <span className="text-[0.6rem] opacity-50 font-mono">⌘↵</span>
        )}
      </button>
    </form>
  );
}
