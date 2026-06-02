## Soma Capital Technical Assessment

This is a technical assessment as part of the interview process for Soma Capital.

> [!IMPORTANT]  
> You will need a Pexels API key to complete the technical assessment portion of the application. You can sign up for a free API key at https://www.pexels.com/api/

To begin, clone this repository to your local machine.

## Development

This is a [NextJS](https://nextjs.org) app, with a SQLite based backend, intended to be run with the LTS version of Node.

To run the development server:

```bash
npm i
npm run dev
```

## Task:

Modify the code to add support for due dates, image previews, and task dependencies.

### Part 1: Due Dates

When a new task is created, users should be able to set a due date.

When showing the task list is shown, it must display the due date, and if the date is past the current time, the due date should be in red.

### Part 2: Image Generation

When a todo is created, search for and display a relevant image to visualize the task to be done.

To do this, make a request to the [Pexels API](https://www.pexels.com/api/) using the task description as a search query. Display the returned image to the user within the appropriate todo item. While the image is being loaded, indicate a loading state.

You will need to sign up for a free Pexels API key to make the fetch request.

### Part 3: Task Dependencies

Implement a task dependency system that allows tasks to depend on other tasks. The system must:

1. Allow tasks to have multiple dependencies
2. Prevent circular dependencies
3. Show the critical path
4. Calculate the earliest possible start date for each task based on its dependencies
5. Visualize the dependency graph

## Solution

Rebuilt the todo app into a full task planner with scheduling intelligence, dependency tracking, and a polished dark-themed UI.

### Due dates

Each task can have a due date via a calendar dropdown. Overdue tasks are flagged in red on the card and in the stats bar.

### Image previews

On creation, the server queries the Pexels API with the task title and attaches a photo. Images load with a shimmer skeleton; if the API fails, the card renders cleanly without one.

### Task dependencies

The core system:

- **Multiple dependencies** — select any combination of existing tasks as blockers when creating or editing.
- **Circular dependency prevention** — the API runs a DFS traversal before saving and rejects cycles with a clear error message (surfaced via toast).
- **Critical path** — forward/backward pass (CPM) identifies the longest chain and highlights it in amber. These tasks, if delayed, delay the entire project.
- **Earliest start dates** — each task shows when it can realistically begin, calculated from its dependency chain's total duration.
- **Interactive dependency graph** — React Flow lays tasks out by earliest start time. Critical-path edges animate. Completed tasks glow green.

### Beyond the requirements

- **Task completion** — circular checkbox toggle with optimistic UI. Completed tasks sort to the bottom, show strikethrough, and turn green in the dependency graph.
- **Inline editing** — pencil icon expands a card into an edit form (title, due date, duration, dependencies). Save calls PATCH and refetches.
- **Toast notifications** — lightweight context-based system. Surfaces errors (failed deletes, cycle rejections, network issues) and confirmations. Auto-dismiss after 4 seconds.
- **Keyboard shortcut** — `⌘↵` / `Ctrl+Enter` submits the form from any field.
- **Performance** — handlers wrapped in `useCallback`, stats memoized, `TaskCard` wrapped in `React.memo` to prevent cascading re-renders.

### How it's built

| Layer       | Tech                                                            |
| ----------- | --------------------------------------------------------------- |
| Framework   | Next.js 14 (App Router)                                         |
| Database    | Prisma + SQLite, self-referencing many-to-many for dependencies |
| Styling     | Tailwind CSS — dark warm stone theme with orange accents        |
| Graph       | React Flow (`@xyflow/react`)                                    |
| Date picker | `react-datepicker`                                              |
| Scheduling  | Pure TypeScript CPM implementation (`lib/scheduling.ts`)        |
| Image API   | Pexels — key stored server-side in `.env`                       |

### Running locally

```bash
git clone https://github.com/RahulPulidindi/soma-technical-assessment.git
cd soma-technical-assessment
npm install
cp .env.example .env   # add your PEXELS_API_KEY
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Submission:

1. Add a new "Solution" section to this README with a description and screenshot or recording of your solution.
2. Push your changes to a public GitHub repository.
3. Submit a link to your repository in the application form.

Thanks for your time and effort. We'll be in touch soon!
