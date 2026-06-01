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

Rebuilt the todo app from scratch into a task planner that actually helps you think about what to work on and in what order.

### Due dates

Each task can have a due date, picked from a calendar dropdown. The date shows up on the task card, and if it's past due, it turns red so you can't miss it.

### Image previews

When you create a task, the server searches the [Pexels API](https://www.pexels.com/api/) using the task title and attaches a relevant photo. The image loads with a shimmer animation, and if nothing comes back (bad query, API down, etc.), the card just renders without one — no errors, no broken state.

### Task dependencies

This is the core of the app. You can mark any task as depending on other tasks. When you do, the system:

- **Prevents circular dependencies** — the API runs a graph traversal before saving and rejects anything that would create a loop.
- **Computes the critical path** — using a forward/backward pass (CPM), it finds the longest chain of dependent tasks and highlights them in amber. These are the tasks that, if delayed, would delay the whole project.
- **Calculates earliest start dates** — each task shows when it can realistically begin, based on how long its dependencies will take.
- **Visualizes the dependency graph** — an interactive node graph (built with React Flow) lays tasks out by their earliest start time, with critical-path edges animated so you can see the bottleneck at a glance.

### How it's built

- **Next.js 14** (App Router) for the frontend and API routes
- **Prisma + SQLite** for the database, with a self-referencing many-to-many relation for dependencies
- **Tailwind CSS** for styling — dark warm theme with orange accents
- **React Flow** (`@xyflow/react`) for the dependency graph
- **react-datepicker** for the calendar
- The Pexels API key lives in `.env` server-side and never reaches the client
- The scheduling logic (`lib/scheduling.ts`) is pure TypeScript with no external dependencies

### Screenshot

> _Add a screenshot here after running `npm run dev`_

---

## Submission:

1. Add a new "Solution" section to this README with a description and screenshot or recording of your solution.
2. Push your changes to a public GitHub repository.
3. Submit a link to your repository in the application form.

Thanks for your time and effort. We'll be in touch soon!
