
import { useEffect, useState } from "react";
import axios from "axios";

import {
  Send,
  Plus,
  Database,
  Bot,
  User,
  Activity,
  Clock,
  Copy,
  Download,
  Table,
  BarChart3,
  TrendingUp,
  Users,
  UsersRound,
  Loader2,
  MessageSquare,
  Trash2,
  Check,
  AlertCircle,
  Moon,
  Sun,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const LOCAL_API_URL = "http://127.0.0.1:8000/api/ask";
const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? LOCAL_API_URL : "");

const suggestions = [
  { text: "What is the average age of employees?", icon: UsersRound },
  { text: "How many employees are in the database?", icon: Users },
  { text: "What is the total absenteeism time?", icon: Clock },
  {
    text: "Show the top 10 employees with highest absenteeism.",
    icon: TrendingUp,
  },
];

function App() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [theme, setTheme] = useState(() =>
    window.localStorage.getItem("sql-assistant-theme") === "dark"
      ? "dark"
      : "light",
  );

  useEffect(() => {
    window.localStorage.setItem("sql-assistant-theme", theme);
  }, [theme]);

  const askQuestion = async (customQuestion) => {
    const userQuestion = (customQuestion || question).trim();

    if (!userQuestion || loading) return;

    if (!API_URL) {
      setError(
        "Backend URL is not configured. Set the VITE_API_URL deployment variable.",
      );
      return;
    }

    const userMessage = {
      id: Date.now(),
      type: "user",
      text: userQuestion,
    };

    setMessages((previous) => [...previous, userMessage]);
    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const response = await axios.post(API_URL, {
        question: userQuestion,
      });

      const data = response.data;

      const assistantMessage = {
        id: Date.now() + 1,
        type: "assistant",
        data: {
          question: data.question || userQuestion,
          sql_query: data.sql_query || "",
          columns: data.columns || data.result?.columns || [],
          rows: data.rows || data.result?.rows || [],
          row_count:
            data.row_count ?? data.result?.row_count ?? 0,
          explanation:
            data.explanation || "The query was executed successfully.",
        },
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        "Something went wrong.";

      setError(errorMessage);

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 2,
          type: "error",
          text: errorMessage,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const newChat = () => {
    setMessages([]);
    setQuestion("");
    setError("");
  };

  const copySQL = async (sql) => {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy SQL. Please copy it manually.");
    }
  };

  const downloadCSV = (data) => {
    const columns = data.columns || [];
    const rows = data.rows || [];

    const escapeCSV = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const csvContent = [
      columns.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "sql_query_results.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const getChartData = (data) => {
    if (!data.columns || data.columns.length < 2) return [];

    return data.rows
      .filter((row) => Array.isArray(row))
      .map((row) => ({
        name: String(row[0] ?? ""),
        value: Number(row[1]),
      }))
      .filter((item) => Number.isFinite(item.value))
      .slice(0, 15);
  };

  return (
    <div
      className="app-shell flex min-h-screen bg-slate-950 text-white"
      data-theme={theme}
    >

      {/* SIDEBAR */}
      <aside className="app-sidebar hidden w-72 flex-col border-r border-slate-800 bg-slate-900 p-5 md:flex">

        <div className="brand-lockup mb-8 flex items-center gap-3">
          <div className="brand-icon rounded-xl bg-blue-600 p-3">
            <Database size={25} />
          </div>

          <div>
            <h1 className="text-lg font-bold">
              SQL Assistant
            </h1>
            <p className="text-xs text-slate-400">
              AI Database Chat
            </p>
          </div>
        </div>

        <button
          onClick={newChat}
          className="new-chat-button flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold transition hover:bg-blue-700"
        >
          <Plus size={19} />
          New Chat
        </button>

        <div className="mt-8">
          <p className="sidebar-section-title mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Recent Conversations
          </p>

          {messages.filter((m) => m.type === "user").length === 0 ? (
            <p className="empty-conversations text-sm text-slate-500">
              No conversations yet.
            </p>
          ) : (
            <div className="space-y-2">
              {messages
                .filter((m) => m.type === "user")
                .slice(-5)
                .reverse()
                .map((message) => (
                  <div
                    key={message.id}
                    className="conversation-item flex items-center gap-2 truncate rounded-lg p-2 text-sm text-slate-300"
                  >
                    <MessageSquare size={15} />
                    <span className="truncate">{message.text}</span>
                  </div>
                ))}
            </div>
          )}
        </div>

        <div className="database-status mt-auto rounded-xl border border-slate-700 bg-slate-800 p-4">
          <div className="mb-2 flex items-center gap-2 text-green-400">
            <span className="h-2 w-2 rounded-full bg-green-400" />
            <span className="text-sm font-semibold">
              Database Connected
            </span>
          </div>

          <p className="text-xs leading-5 text-slate-400">
            SQLite Database
            <br />
            740 Employee Records
          </p>

          <div className="mt-4 border-t border-slate-700 pt-3 text-xs text-slate-400">
            Powered by LangChain + Groq
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="app-main flex min-w-0 flex-1 flex-col">

        {/* HEADER */}
        <header className="app-header flex items-center justify-between border-b border-slate-800 bg-slate-900 px-5 py-4 md:px-8">
          <div className="workspace-heading">
            <h2 className="workspace-title text-lg font-bold">
              AI SQL Workspace
            </h2>
            <p className="workspace-subtitle text-xs text-slate-400">
              Ask questions about your database in plain English.
            </p>
          </div>

          <div className="header-actions">
            <button
              onClick={() =>
                setTheme((currentTheme) =>
                  currentTheme === "light" ? "dark" : "light",
                )
              }
              className="theme-toggle-button"
              type="button"
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            <button
              onClick={newChat}
              className="clear-chat-button rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:bg-slate-800"
              title="Clear chat"
              aria-label="Clear chat"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </header>

        {/* CHAT AREA */}
        <section className="chat-area flex-1 overflow-y-auto px-4 py-8 md:px-10">

          {messages.length === 0 && (
            <div className="welcome-state mx-auto flex max-w-3xl flex-col items-center pt-10 text-center">

              <div className="welcome-icon mb-6 rounded-2xl bg-blue-600/20 p-5 text-blue-400">
                <Database size={40} />
              </div>

              <h1 className="welcome-title mb-3 text-3xl font-bold md:text-4xl">
                Chat with your Database
              </h1>

              <p className="welcome-copy mb-10 max-w-xl text-slate-400">
                Transform natural language into SQL queries.
                Explore your employee dataset and get AI-powered
                explanations and insights.
              </p>

              <div className="suggestion-grid grid w-full gap-3 sm:grid-cols-2">
                {suggestions.map(({ text, icon: SuggestionIcon }) => (
                  <button
                    key={text}
                    onClick={() => askQuestion(text)}
                    disabled={loading}
                    className="suggestion-card rounded-xl border border-slate-700 bg-slate-900 p-4 text-left text-sm text-slate-300 transition hover:border-blue-500 hover:bg-slate-800"
                  >
                    <SuggestionIcon
                      size={17}
                      className="mb-3 text-blue-400"
                    />
                    {text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* MESSAGES */}
          <div className="message-list mx-auto max-w-4xl space-y-8">

            {messages.map((message) => (

              <div key={message.id}>

                {/* USER MESSAGE */}
                {message.type === "user" && (
                  <div className="user-message flex justify-end gap-3">
                    <div className="user-bubble max-w-[85%] rounded-2xl rounded-tr-sm bg-blue-600 px-5 py-3">
                      <p className="text-sm leading-6">
                        {message.text}
                      </p>
                    </div>

                    <div className="user-avatar h-9 rounded-full bg-slate-700 p-2" role="img" aria-label="You">
                      <User size={18} />
                    </div>
                  </div>
                )}

                {/* ERROR MESSAGE */}
                {message.type === "error" && (
                  <div className="error-message flex gap-3 rounded-xl border border-red-900 bg-red-950/40 p-4 text-red-300">
                    <AlertCircle size={20} />
                    <p className="text-sm">{message.text}</p>
                  </div>
                )}

                {/* ASSISTANT RESPONSE */}
                {message.type === "assistant" && (
                  <div className="assistant-message space-y-5">

                    <div className="assistant-identity flex items-center gap-3">
                      <div className="assistant-avatar rounded-full bg-purple-600 p-2" role="img" aria-label="SQL Assistant">
                        <Bot size={20} />
                      </div>

                      <div>
                        <h3 className="assistant-name font-semibold">
                          SQL Assistant
                        </h3>
                        <p className="assistant-status text-xs text-slate-400">
                          Query completed
                        </p>
                      </div>
                    </div>

                    {/* AI ANALYSIS */}
                    <div className="analysis-card rounded-xl border border-blue-900 bg-blue-950/40 p-5">
                      <div className="mb-3 flex items-center gap-2 font-semibold text-blue-300">
                        <Activity size={19} />
                        AI Analysis
                      </div>

                      <p className="whitespace-pre-wrap text-sm leading-7 text-slate-200">
                        {message.data.explanation}
                      </p>
                    </div>

                    {/* GENERATED SQL */}
                    <div className="sql-card overflow-hidden rounded-xl border border-slate-700 bg-slate-900">

                      <div className="card-header flex items-center justify-between border-b border-slate-700 px-4 py-3">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <Database
                            size={17}
                            className="text-blue-400"
                          />
                          Generated SQL Query
                        </div>

                        <button
                          onClick={() =>
                            copySQL(message.data.sql_query)
                          }
                          className="secondary-button flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-xs transition hover:bg-slate-700"
                        >
                          {copied ? (
                            <Check size={14} />
                          ) : (
                            <Copy size={14} />
                          )}
                          {copied ? "Copied" : "Copy SQL"}
                        </button>
                      </div>

                      <pre className="sql-code overflow-x-auto p-5 text-sm leading-7 text-green-300">
                        <code>{message.data.sql_query}</code>
                      </pre>
                    </div>

                    {/* RESULTS */}
                    <div className="results-card overflow-hidden rounded-xl border border-slate-700 bg-slate-900">

                      <div className="results-header flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 p-4">

                        <div className="flex items-center gap-2 font-semibold">
                          <Table
                            size={18}
                            className="text-blue-400"
                          />
                          Query Results
                        </div>

                        <button
                          onClick={() => downloadCSV(message.data)}
                          className="secondary-button flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-xs transition hover:bg-slate-700"
                        >
                          <Download size={15} />
                          Export CSV
                        </button>
                      </div>

                      {/* RESULT STATISTICS */}
                      <div className="stats-grid grid grid-cols-2 gap-3 p-4">
                        <div className="stat-card rounded-lg bg-slate-800 p-4">
                          <p className="text-xs text-slate-400">
                            Rows Returned
                          </p>
                          <p className="mt-2 text-2xl font-bold">
                            {message.data.row_count}
                          </p>
                        </div>

                        <div className="stat-card rounded-lg bg-slate-800 p-4">
                          <p className="text-xs text-slate-400">
                            Columns
                          </p>
                          <p className="mt-2 text-2xl font-bold">
                            {message.data.columns.length}
                          </p>
                        </div>
                      </div>

                      {/* RESULT TABLE */}
                      {message.data.rows.length > 0 && (
                        <div className="overflow-x-auto p-4 pt-0">
                          <table className="w-full border-collapse text-left text-sm">

                            <thead>
                              <tr className="bg-slate-800 text-slate-300">
                                {message.data.columns.map(
                                  (column, index) => (
                                    <th
                                      key={index}
                                      className="whitespace-nowrap border-b border-slate-700 px-4 py-3"
                                    >
                                      {column}
                                    </th>
                                  )
                                )}
                              </tr>
                            </thead>

                            <tbody>
                              {message.data.rows.map((row, rowIndex) => (
                                <tr
                                  key={rowIndex}
                                  className="result-row border-b border-slate-800 transition hover:bg-slate-800/60"
                                >
                                  {row.map((value, columnIndex) => (
                                    <td
                                      key={columnIndex}
                                      className="whitespace-nowrap px-4 py-3 text-slate-300"
                                    >
                                      {value === null
                                        ? "NULL"
                                        : String(value)}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>

                          </table>
                        </div>
                      )}

                      {message.data.rows.length === 0 && (
                        <p className="empty-results p-5 text-sm text-slate-400">
                          No records found.
                        </p>
                      )}
                    </div>

                    {/* CHART */}
                    {getChartData(message.data).length > 0 && (
                      <div className="chart-card rounded-xl border border-slate-700 bg-slate-900 p-5">

                        <div className="mb-5 flex items-center gap-2 font-semibold">
                          <BarChart3
                            size={19}
                            className="text-purple-400"
                          />
                          Data Visualization
                        </div>

                        <div className="h-72 w-full">
                          <ResponsiveContainer
                            width="100%"
                            height="100%"
                          >
                            <BarChart
                              data={getChartData(message.data)}
                            >
                              <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#e5e9f2"
                              />

                              <XAxis
                                dataKey="name"
                                stroke="#77839b"
                              />

                              <YAxis stroke="#77839b" />

                              <Tooltip
                                contentStyle={{
                                  backgroundColor: "#1e293b",
                                  border: "1px solid #475569",
                                  borderRadius: "8px",
                                  color: "#fff",
                                }}
                              />

                              <Bar
                                dataKey="value"
                                fill="#6666de"
                                radius={[5, 5, 0, 0]}
                              />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                  </div>
                )}

              </div>
            ))}

            {/* LOADING */}
            {loading && (
              <div className="loading-state flex items-center gap-3 text-blue-300">
                <div className="assistant-avatar rounded-full bg-purple-600 p-2" role="img" aria-label="SQL Assistant">
                  <Bot size={20} />
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                  Generating SQL and analyzing results...
                </div>
              </div>
            )}

          </div>
        </section>

        {/* INPUT AREA */}
        <footer className="composer-footer border-t border-slate-800 bg-slate-900 p-4 md:px-10">

          <div className="mx-auto max-w-4xl">

            {error && (
              <p className="inline-error mb-3 text-sm text-red-400">
                {error}
              </p>
            )}

            <form
              onSubmit={(event) => {
                event.preventDefault();
                askQuestion();
              }}
              className="composer flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-800 p-2 focus-within:border-blue-500"
            >

              <input
                type="text"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask anything about your database..."
                className="composer-input min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500"
                disabled={loading}
              />

              <button
                type="submit"
                disabled={!question.trim() || loading}
                className="send-button rounded-xl bg-blue-600 p-3 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send size={19} />
              </button>

            </form>

            <p className="composer-disclaimer mt-3 text-center text-xs text-slate-500">
              AI-generated SQL can contain errors. Always review
              queries before using them.
            </p>

          </div>
        </footer>

      </main>
    </div>
  );
}

export default App;
