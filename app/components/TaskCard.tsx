"use client";
import { useState, FormEvent, memo } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { TodoItem } from "../types";
import { ScheduledTask } from "../../lib/scheduling";

interface Props {
  todo: TodoItem;
  scheduled: ScheduledTask | undefined;
  allTodos: TodoItem[];
  onDelete: (id: number) => void;
  onToggle: (id: number, completed: boolean) => void;
  onUpdate: (id: number, data: Partial<Pick<TodoItem, "title" | "dueDate" | "estimatedDays"> & { dependencyIds: number[] }>) => void;
  index: number;
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function fmtStart(days: number): string {
  if (days === 0) return "Starts today";
  if (days === 1) return "Starts in 1 day";
  return `Starts in ${days} days`;
}

function TaskCard({ todo, scheduled, allTodos, onDelete, onToggle, onUpdate, index }: Props) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit form state
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDueDate, setEditDueDate] = useState<Date | null>(todo.dueDate ? new Date(todo.dueDate) : null);
  const [editDays, setEditDays] = useState(todo.estimatedDays);
  const [editDepIds, setEditDepIds] = useState<number[]>(todo.dependencies.map((d) => d.id));

  const isOverdue = !todo.completed && todo.dueDate && new Date(todo.dueDate) < new Date();
  const onCritical = scheduled?.onCriticalPath ?? false;

  const depTitles = todo.dependencies
    .map((d) => allTodos.find((t) => t.id === d.id)?.title ?? `#${d.id}`)
    .filter(Boolean);

  const otherTodos = allTodos.filter((t) => t.id !== todo.id);

  const openEdit = () => {
    setEditTitle(todo.title);
    setEditDueDate(todo.dueDate ? new Date(todo.dueDate) : null);
    setEditDays(todo.estimatedDays);
    setEditDepIds(todo.dependencies.map((d) => d.id));
    setEditing(true);
  };

  const cancelEdit = () => setEditing(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) return;
    setSaving(true);
    await onUpdate(todo.id, {
      title: editTitle.trim(),
      dueDate: editDueDate ? editDueDate.toISOString() : null,
      estimatedDays: editDays,
      dependencyIds: editDepIds,
    });
    setSaving(false);
    setEditing(false);
  };

  const toggleEditDep = (id: number) => {
    setEditDepIds((prev) => prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]);
  };

  // Inline edit form
  if (editing) {
    return (
      <li className="card overflow-hidden anim-fadeUp" style={{ animationDelay: `${index * 40}ms` }}>
        <form onSubmit={handleSave} className="p-4 space-y-3">
          <p className="text-[0.6875rem] font-semibold text-[var(--ink-3)] uppercase tracking-wide">Edit task</p>

          <input
            className="app-input"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Task title"
            required
            autoFocus
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[0.6875rem] font-medium text-[var(--ink-3)] mb-1 uppercase tracking-wide">Due date</label>
              <DatePicker
                selected={editDueDate}
                onChange={(d: Date | null) => setEditDueDate(d)}
                placeholderText="Pick a date"
                dateFormat="MMM d, yyyy"
                popperPlacement="bottom-start"
              />
            </div>
            <div>
              <label className="block text-[0.6875rem] font-medium text-[var(--ink-3)] mb-1 uppercase tracking-wide">Duration (days)</label>
              <input
                type="number"
                className="app-input"
                min={1}
                max={365}
                value={editDays}
                onChange={(e) => setEditDays(Math.max(1, parseInt(e.target.value) || 1))}
              />
            </div>
          </div>

          {otherTodos.length > 0 && (
            <div>
              <label className="block text-[0.6875rem] font-medium text-[var(--ink-3)] mb-2 uppercase tracking-wide">Depends on</label>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {otherTodos.map((t) => {
                  const selected = editDepIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleEditDep(t.id)}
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

          <div className="flex gap-2 pt-1">
            <button type="submit" disabled={saving || !editTitle.trim()} className="btn btn-primary text-xs px-4 py-2">
              {saving ? "Saving..." : "Save"}
            </button>
            <button type="button" onClick={cancelEdit} className="btn btn-ghost text-xs px-4 py-2">
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li
      className={`card anim-fadeUp overflow-hidden transition-opacity ${onCritical ? "critical" : ""} ${todo.completed ? "opacity-60" : ""}`}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      {/* Image */}
      {todo.imageUrl && !todo.completed && (
        <div className="relative w-full" style={{ aspectRatio: "16 / 7" }}>
          {!imgLoaded && <div className="absolute inset-0 skeleton rounded-none" />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={todo.imageUrl}
            alt=""
            className={`w-full h-full object-cover transition-opacity duration-500 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
            onLoad={() => setImgLoaded(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] via-transparent to-transparent opacity-60" />
        </div>
      )}

      <div className="p-4 space-y-2.5">
        {/* Title row */}
        <div className="flex items-start justify-between gap-3">
          {/* Checkbox + title */}
          <div className="flex items-start gap-2.5 flex-1 min-w-0">
            <button
              onClick={() => onToggle(todo.id, !todo.completed)}
              aria-label={todo.completed ? "Mark incomplete" : "Mark complete"}
              className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border-2 transition-colors flex items-center justify-center"
              style={{
                borderColor: todo.completed ? "var(--accent)" : "var(--border-2)",
                background: todo.completed ? "var(--accent)" : "transparent",
              }}
            >
              {todo.completed && (
                <svg className="w-3 h-3" fill="none" stroke="white" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                {onCritical && !todo.completed && <span className="tag tag-amber">Critical Path</span>}
                {isOverdue && <span className="tag tag-red">Overdue</span>}
                {todo.completed && <span className="tag tag-muted">Done</span>}
              </div>
              <h3
                className="font-semibold text-sm text-[var(--ink)] leading-snug"
                style={{ textDecoration: todo.completed ? "line-through" : "none", color: todo.completed ? "var(--ink-3)" : undefined }}
              >
                {todo.title}
              </h3>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex-shrink-0 flex items-center gap-1">
            {!todo.completed && (
              <button onClick={openEdit} className="btn-ghost-icon" aria-label="Edit">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            )}
            {confirmDelete ? (
              <div className="flex gap-1">
                <button onClick={() => onDelete(todo.id)} className="btn text-xs px-2.5 py-1 text-[var(--red)] bg-[var(--red-bg)] rounded-lg font-medium">
                  Delete
                </button>
                <button onClick={() => setConfirmDelete(false)} className="btn btn-ghost text-xs px-2.5 py-1">
                  Keep
                </button>
              </div>
            ) : (
              <button onClick={() => setConfirmDelete(true)} className="btn-danger" aria-label="Delete">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Meta badges */}
        {!todo.completed && (
          <div className="flex flex-wrap gap-1.5 items-center">
            {todo.dueDate && (
              <span className={`tag ${isOverdue ? "tag-red" : "tag-default"}`}>
                Due {fmtDate(todo.dueDate)}
              </span>
            )}
            <span className="tag tag-muted font-mono">{todo.estimatedDays}d est.</span>
            {scheduled && scheduled.earliestStartDays > 0 && (
              <span className="tag tag-highlight">{fmtStart(scheduled.earliestStartDays)}</span>
            )}
          </div>
        )}

        {/* Dependencies */}
        {!todo.completed && depTitles.length > 0 && (
          <div className="pt-2 border-t border-[var(--border)]">
            <p className="text-[var(--ink-3)] text-[0.65rem] font-medium uppercase tracking-wider mb-1.5">
              Depends on
            </p>
            <div className="flex flex-wrap gap-1.5">
              {depTitles.map((title, i) => (
                <span key={i} className="tag tag-default text-xs">
                  {title.length > 22 ? title.slice(0, 22) + "..." : title}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </li>
  );
}

export default memo(TaskCard);
