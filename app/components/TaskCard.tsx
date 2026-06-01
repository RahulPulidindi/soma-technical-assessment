"use client";
import { useState } from "react";
import { TodoItem } from "../types";
import { ScheduledTask } from "../../lib/scheduling";

interface Props {
  todo: TodoItem;
  scheduled: ScheduledTask | undefined;
  allTodos: TodoItem[];
  onDelete: (id: number) => void;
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

export default function TaskCard({ todo, scheduled, allTodos, onDelete, index }: Props) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isOverdue = todo.dueDate && new Date(todo.dueDate) < new Date();
  const onCritical = scheduled?.onCriticalPath ?? false;

  const depTitles = todo.dependencies
    .map((d) => allTodos.find((t) => t.id === d.id)?.title ?? `#${d.id}`)
    .filter(Boolean);

  return (
    <li
      className={`card anim-fadeUp overflow-hidden ${onCritical ? "critical" : ""}`}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      {/* Image — wide, breathing */}
      {todo.imageUrl && (
        <div className="relative w-full" style={{ aspectRatio: "16 / 7" }}>
          {!imgLoaded && <div className="absolute inset-0 skeleton rounded-none" />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={todo.imageUrl}
            alt=""
            className={`w-full h-full object-cover transition-opacity duration-500 ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
            onLoad={() => setImgLoaded(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] via-transparent to-transparent opacity-60" />
        </div>
      )}

      <div className="p-4 space-y-2.5">
        {/* Title + delete */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              {onCritical && <span className="tag tag-amber">Critical Path</span>}
              {isOverdue && <span className="tag tag-red">Overdue</span>}
            </div>
            <h3 className="font-semibold text-sm text-[var(--ink)] leading-snug">
              {todo.title}
            </h3>
          </div>

          <div className="flex-shrink-0">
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

        {/* Dependencies */}
        {depTitles.length > 0 && (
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
