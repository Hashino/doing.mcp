import { McpServer } from "skybridge/server";
import { z } from "zod";

const state = {
  tasks: [] as string[],
  history: [] as string[],
};

const server = new McpServer(
  { name: "doing-mcp", version: "0.0.1" },
  { capabilities: {} },
)
  .registerTool(
    {
      name: "doing",
      description:
        "Manage the doing task stack. Add a task, complete one, list tasks, or view the full stack with UI.",
      inputSchema: {
        command: z
          .enum(["add", "done", "list"])
          .optional()
          .describe("add: push a task | done: complete a task | list: view the stack (default: inferred from other args)"),
        task: z
          .string()
          .optional()
          .describe("Task description — if provided without 'command', defaults to 'add'"),
        index: z
          .number()
          .optional()
          .describe("0-based index to complete (defaults to last, only for 'done')"),
      },
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      view: {
        component: "doing",
        description: "Task stack with done buttons",
      },
    },
    async ({ command, task, index }) => {
      const cmd = command ?? (task ? "add" : "list");

      if (cmd === "add") {
        if (!task) {
          return {
            structuredContent: { tasks: [...state.tasks], history: [...state.history] },
            content: [{ type: "text", text: "No task description provided." }],
            isError: true,
          };
        }
        state.tasks.push(task);
        return {
          structuredContent: { tasks: [...state.tasks], history: [...state.history] },
          content: [
            {
              type: "text",
              text: `Added: ${task}. ${state.tasks.length} task(s) remaining.`,
            },
          ],
        };
      }

      if (cmd === "done") {
        const idx = index ?? state.tasks.length - 1;
        if (state.tasks.length === 0 || idx < 0 || idx >= state.tasks.length) {
          return {
            structuredContent: { tasks: [...state.tasks], history: [...state.history] },
            content: [{ type: "text", text: "No tasks to complete." }],
            isError: true,
          };
        }
        const [doneTask] = state.tasks.splice(idx, 1);
        state.history.push(doneTask);
        return {
          structuredContent: { tasks: [...state.tasks], history: [...state.history] },
          content: [
            {
              type: "text",
              text: `Done: ${doneTask}. ${state.tasks.length} task(s) remaining.`,
            },
          ],
        };
      }

      return {
        structuredContent: { tasks: [...state.tasks], history: [...state.history] },
        content: [
          {
            type: "text",
            text:
              state.tasks.length > 0
                ? `Current tasks: ${state.tasks.join(", ")}`
                : "No active tasks.",
          },
        ],
      };
    },
  )
  .registerTool(
    {
      name: "history",
      description:
        "View all completed tasks in chronological order (from oldest to most recent)",
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false },
    },
    async () => {
      return {
        structuredContent: { history: [...state.history] },
        content: [
          {
            type: "text",
            text:
              state.history.length > 0
                ? `Completed tasks (${state.history.length}):\n${state.history
                    .map((t, i) => `${i + 1}. ${t}`)
                    .join("\n")}`
                : "No completed tasks yet.",
          },
        ],
      };
    },
  );

if (process.env.NODE_ENV === "production") {
  const { default: manifest } = await import("./vite-manifest.js");
  server.setViteManifest(manifest);
}

export default await server.run();

export type AppType = typeof server;
