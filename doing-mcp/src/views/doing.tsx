import "@/index.css";
import { useState, useEffect } from "react";
import { useToolInfo, useCallTool } from "../helpers.js";

export default function Doing() {
  const info = useToolInfo();
  const output =
    "output" in info
      ? (info.output as { tasks?: string[]; history?: string[] }) ?? {}
      : {};
  const { callTool, data: result, isPending } = useCallTool("doing");

  const [tasks, setTasks] = useState<string[]>(output.tasks ?? []);
  const [history, setHistory] = useState<string[]>(output.history ?? []);
  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    if (output.tasks) setTasks(output.tasks);
    if (output.history) setHistory(output.history);
  }, [output]);

  useEffect(() => {
    if (result?.structuredContent) {
      setTasks(result.structuredContent.tasks);
      setHistory(result.structuredContent.history);
      setNewTask("");
    }
  }, [result]);

  return (
    <div className="font-doing mx-auto w-full max-w-2xl" style={{ background: "#2e3440" }}>
      <div
        style={{
          background: "rgba(59, 66, 82, 0.6)",
          backdropFilter: "blur(10px)",
          border: "1px solid #4c566a",
          borderRadius: "3px",
          boxShadow: "0 10px 40px rgba(46, 52, 64, 0.4)",
        }}
        className="p-5"
      >
        <h2
          style={{ color: "#eceff4" }}
          className="text-xl font-bold mb-4 tracking-tight"
        >
          /doing
        </h2>

        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && newTask.trim()) {
                callTool({ command: "add", task: newTask.trim() });
              }
            }}
            placeholder="Add a task..."
            style={{
              background: "rgba(76, 86, 106, 0.9)",
              border: "1px solid #4c566a",
              color: "#d8dee9",
              borderRadius: "3px",
            }}
            className="flex-1 px-3 py-2 text-sm outline-none transition-all duration-300 font-doing"
            onFocus={(e) => {
              e.target.style.borderColor = "#88c0d0";
              e.target.style.boxShadow = "0 0 0 1px #88c0d0";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#4c566a";
              e.target.style.boxShadow = "none";
            }}
          />
          <button
            onClick={() => {
              if (newTask.trim()) {
                callTool({ command: "add", task: newTask.trim() });
              }
            }}
            disabled={isPending}
            style={{
              background: "transparent",
              border: "1px solid #88c0d0",
              color: "#88c0d0",
              borderRadius: "3px",
            }}
            className="px-3 py-2 text-sm font-medium transition-all duration-300 hover:bg-[#88c0d0]/10 disabled:opacity-40 font-doing"
          >
            {isPending ? "..." : "Add"}
          </button>
        </div>

        <div
          data-llm={
            tasks.length > 0
              ? `Active tasks: ${tasks.join(", ")}`
              : "No active tasks"
          }
          className="flex flex-col gap-1.5 mb-4"
        >
          {tasks.length === 0 ? (
            <p style={{ color: "#4c566a" }} className="text-sm italic">
              no active tasks
            </p>
          ) : (
            tasks.map((task, i) => (
              <div
                key={`${task}-${i}`}
                style={{
                  background: "rgba(46, 52, 64, 0.4)",
                  border: "1px solid #4c566a",
                  borderRadius: "3px",
                }}
                className="flex items-center justify-between px-3 py-2 transition-all duration-300"
              >
                <span style={{ color: "#d8dee9" }} className="text-sm">
                  {task}
                </span>
                <button
                  onClick={() => callTool({ command: "done", index: i })}
                  disabled={isPending}
                  style={{
                    background: "transparent",
                    border: "1px solid #a3be8c",
                    color: "#a3be8c",
                    borderRadius: "3px",
                  }}
                  className="px-2 py-1 text-xs font-medium transition-all duration-300 hover:bg-[#a3be8c]/10 disabled:opacity-40 font-doing"
                >
                  {isPending ? "..." : "Done"}
                </button>
              </div>
            ))
          )}
        </div>

        {history.length > 0 && (
          <div
            style={{ borderTop: "1px solid rgba(76, 86, 106, 0.3)" }}
            className="pt-3"
          >
            <h3
              style={{ color: "#4c566a" }}
              className="text-xs font-medium mb-2 tracking-wider uppercase"
            >
              completed
            </h3>
            <div className="flex flex-col gap-1">
              {history.map((task, i) => (
                <span
                  key={`h-${i}`}
                  style={{ color: "#4c566a" }}
                  className="text-xs line-through"
                >
                  {task}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
