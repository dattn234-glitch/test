import React, { useState, useEffect, useMemo } from "react";
import {
  CheckCircle2,
  Search,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Tag,
  ExternalLink,
  Link as LinkIcon,
  X,
  Edit2,
  Filter,
} from "lucide-react";
import { Todo, Priority, ViewType, SubTask, Category, WebLink } from "./types";
import { CATEGORIES, getRandomGradient } from "./constants";

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem("zentask-todos-v4");
    return saved ? JSON.parse(saved) : [];
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");

  // Quick Add State
  const [inputValue, setInputValue] = useState("");
  const [inputCategory, setInputCategory] = useState("work");

  // Expansion & Menus
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());
  const [customCategories, setCustomCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem("zentask-categories");
    return saved ? JSON.parse(saved) : CATEGORIES;
  });
  const [editingTag, setEditingTag] = useState<string | null>(null);
  const [editingTagValue, setEditingTagValue] = useState("");

  // Manual Add Inputs
  const [newSubTask, setNewSubTask] = useState<{ [key: string]: string }>({});
  const [newLink, setNewLink] = useState<{
    [key: string]: { title: string; url: string };
  }>({});

  useEffect(() => {
    localStorage.setItem("zentask-todos-v4", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem(
      "zentask-categories",
      JSON.stringify(customCategories)
    );
  }, [customCategories]);

  const toggleExpand = (id: string) => {
    setExpandedTasks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addTodo = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;

    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: inputValue,
      completed: false,
      priority: Priority.MEDIUM,
      category: inputCategory,
      createdAt: Date.now(),
      subTasks: [],
      links: [],
    };

    setTodos((prev) => [newTodo, ...prev]);
    setInputValue("");
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const changeCategory = (todoId: string, newCatId: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === todoId ? { ...t, category: newCatId } : t))
    );
  };

  const updateCategoryName = (categoryId: string, newName: string) => {
    if (!newName.trim()) return;
    setCustomCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId ? { ...cat, name: newName.trim() } : cat
      )
    );
    setEditingTag(null);
  };

  const deleteSubTask = (todoId: string, subTaskId: string) => {
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id === todoId) {
          return { ...t, subTasks: t.subTasks.filter((st) => st.id !== subTaskId) };
        }
        return t;
      })
    );
  };

  const addManualSubTask = (todoId: string) => {
    const text = newSubTask[todoId];
    if (!text?.trim()) return;

    setTodos((prev) =>
      prev.map((t) => {
        if (t.id === todoId) {
          return {
            ...t,
            subTasks: [
              ...t.subTasks,
              { id: crypto.randomUUID(), text, completed: false },
            ],
          };
        }
        return t;
      })
    );
    setNewSubTask((prev) => ({ ...prev, [todoId]: "" }));
  };

  const addManualLink = (todoId: string) => {
    const data = newLink[todoId];
    if (!data?.title?.trim() || !data?.url?.trim()) return;

    let url = data.url;
    if (!url.startsWith("http")) url = "https://" + url;

    setTodos((prev) =>
      prev.map((t) => {
        if (t.id === todoId) {
          return {
            ...t,
            links: [
              ...t.links,
              { id: crypto.randomUUID(), title: data.title, url },
            ],
          };
        }
        return t;
      })
    );
    setNewLink((prev) => ({ ...prev, [todoId]: { title: "", url: "" } }));
  };

  const deleteLink = (todoId: string, linkId: string) => {
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id === todoId) {
          return { ...t, links: t.links.filter((l) => l.id !== linkId) };
        }
        return t;
      })
    );
  };

  const toggleSubTask = (todoId: string, subTaskId: string) => {
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id === todoId) {
          return {
            ...t,
            subTasks: t.subTasks.map((st) =>
              st.id === subTaskId ? { ...st, completed: !st.completed } : st
            ),
          };
        }
        return t;
      })
    );
  };

  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      const matchesSearch = todo.text
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;

      if (filterCategory === "all") return true;
      if (filterCategory === "completed") return todo.completed;
      return todo.category === filterCategory && !todo.completed;
    });
  }, [todos, filterCategory, searchQuery]);

  return (
    <div className="flex h-screen bg-white text-[#37352f] overflow-hidden selection:bg-[#c3e1ff]">
      {/* Sidebar */}
      <aside
        className={`bg-[#f7f6f3] border-r border-[#ececeb] transition-all duration-300 ease-in-out z-30 ${
          isSidebarOpen ? "w-64" : "w-0 overflow-hidden"
        }`}
      >
        <div className="p-4 flex flex-col h-full min-w-[256px]">
          <div className="flex items-center gap-2 px-2 py-2 mb-8 cursor-pointer hover:bg-[#ebeaea] rounded-lg transition-all group">
            <div className="w-7 h-7 bg-[#37352f] rounded-md flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105">
              <Layout size={14} />
            </div>
            <span className="font-semibold text-[14px] truncate tracking-tight">
              Personal Workspace
            </span>
          </div>

          <nav className="flex-1 space-y-0.5">
            <SidebarItem
              icon={<Inbox size={17} />}
              label="Inbox"
              active={activeView === "all"}
              onClick={() => setActiveView("all")}
              count={todos.filter((t) => !t.completed).length}
            />
            <SidebarItem
              icon={<CheckCircle2 size={17} />}
              label="Archive"
              active={activeView === "completed"}
              onClick={() => setActiveView("completed")}
            />

            <div className="mt-10 mb-2 px-3 flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#91918e] uppercase tracking-[0.1em]">
                Tags
              </span>
              <button
                onClick={() => {
                  const name = prompt("New Tag Name?");
                  if (name)
                    setCustomCategories([
                      ...customCategories,
                      {
                        id: name.toLowerCase().replace(/\s/g, "-"),
                        name,
                        gradient: getRandomGradient(),
                      },
                    ]);
                }}
                className="p-1 hover:bg-[#ebeaea] rounded text-[#91918e] transition-colors"
              >
                <Plus size={12} />
              </button>
            </div>

            {customCategories.map((cat) => (
              <SidebarItem
                key={cat.id}
                icon={
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ background: cat.gradient }}
                  />
                }
                label={cat.name}
                active={activeView === cat.id}
                onClick={() => setActiveView(cat.id)}
                count={
                  todos.filter((t) => t.category === cat.id && !t.completed)
                    .length
                }
              />
            ))}
          </nav>

          <div className="pt-4 mt-auto border-t border-[#ececeb]">
            <SidebarItem
              icon={<Trash2 size={17} />}
              label="Clear History"
              onClick={() => {
                if (confirm("Clear all tasks?")) setTodos([]);
              }}
            />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative bg-white">
        <header className="sticky top-0 bg-white/90 backdrop-blur-md z-20 px-10 py-3 flex items-center justify-between border-b border-[#f1f1f0]">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1.5 hover:bg-[#f1f1f0] rounded text-[#91918e] transition-colors"
            >
              <Hash size={18} />
            </button>
            <nav className="flex items-center gap-2 text-[13px] text-[#91918e] font-medium">
              <span className="text-[#37352f] font-semibold">
                {activeView === "all"
                  ? "Workspace"
                  : customCategories.find((c) => c.id === activeView)?.name}
              </span>
            </nav>
          </div>

          <div className="relative max-w-[240px] w-full">
            <Search
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#91918e]"
              size={13}
            />
            <input
              type="text"
              placeholder="Filter tasks or links..."
              className="w-full bg-[#f1f1f0] border-none rounded-md px-8 py-1.5 text-[12px] focus:ring-1 focus:ring-blue-400 focus:outline-none transition-all focus:bg-white"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-12 pt-16 pb-48">
          <div className="mb-14">
            <h2 className="text-4xl font-bold tracking-tight text-[#37352f] mb-2">
              {activeView === "all"
                ? "Capture"
                : customCategories.find((c) => c.id === activeView)?.name}
            </h2>
            <p className="text-[#91918e] text-[14px]">
              Quickly save tasks, sub-tasks, and reference links.
            </p>
          </div>

          {/* Quick Add Form */}
          <form onSubmit={addTodo} className="mb-16">
            <div className="flex flex-col gap-4 p-5 bg-[#fcfcfb] rounded-xl border border-[#ececeb] shadow-sm hover:border-[#d1d1d1] transition-all">
              <div className="flex items-center gap-4">
                <Plus className="text-[#91918e]" size={20} />
                <input
                  type="text"
                  placeholder="What are you working on?"
                  className="flex-1 bg-transparent border-none text-[19px] font-medium focus:ring-0 focus:outline-none placeholder:text-[#91918e]/30 text-[#37352f]"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                />
              </div>
              <div className="flex items-center justify-between pl-9 pr-1">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div
                      onClick={() =>
                        setActiveMenu(
                          activeMenu === "new-task-cat" ? null : "new-task-cat"
                        )
                      }
                      className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-[#ececeb] rounded-md text-[11px] font-medium text-[#6b6b6b] hover:bg-[#f1f1f0] cursor-pointer transition-colors"
                    >
                      <Tag size={12} className="text-[#91918e]" />
                      {
                        customCategories.find((c) => c.id === inputCategory)
                          ?.name
                      }
                    </div>
                    {activeMenu === "new-task-cat" && (
                      <div className="absolute left-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-[#ececeb] z-50 p-1 animate-in zoom-in-95 duration-100">
                        {customCategories.map((cat) => (
                          <div
                            key={cat.id}
                            onClick={() => {
                              setInputCategory(cat.id);
                              setActiveMenu(null);
                            }}
                            className="flex items-center gap-2 px-3 py-1.5 text-[12px] hover:bg-[#f1f1f0] rounded-md cursor-pointer text-[#37352f]"
                          >
                            <div
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ background: cat.gradient }}
                            />
                            {cat.name}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#37352f] text-white text-[13px] font-bold rounded-lg hover:bg-black transition-all shadow-md active:scale-95 disabled:opacity-30"
                  disabled={!inputValue.trim()}
                >
                  Create
                </button>
              </div>
            </div>
          </form>

          {/* Task List */}
          <div className="space-y-1">
            {filteredTodos.map((todo) => {
              const cat =
                customCategories.find((c) => c.id === todo.category) ||
                customCategories[0];
              const completedCount = todo.subTasks.filter(
                (st) => st.completed
              ).length;
              const progress =
                todo.subTasks.length > 0
                  ? (completedCount / todo.subTasks.length) * 100
                  : 0;

              return (
                <div key={todo.id} className="group relative">
                  <div className="flex flex-col py-3 px-3 hover:bg-[#f7f6f3]/60 rounded-xl transition-all border border-transparent hover:border-[#ececeb]">
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleExpand(todo.id)}
                        className="p-1 mt-1 rounded-md hover:bg-white text-[#91918e] transition-all"
                      >
                        {expandedTasks.has(todo.id) ? (
                          <ChevronDown size={14} />
                        ) : (
                          <ChevronRight size={14} />
                        )}
                      </button>

                      <div className="relative flex items-center justify-center mt-1.5">
                        <input
                          type="checkbox"
                          checked={todo.completed}
                          onChange={() => toggleTodo(todo.id)}
                          className="w-5 h-5 rounded-md border-2 border-[#e1e1e1] text-[#37352f] focus:ring-0 cursor-pointer checked:bg-[#37352f]"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-4">
                          <span
                            className={`text-[16px] font-medium tracking-tight transition-all ${
                              todo.completed
                                ? "line-through text-[#91918e]"
                                : "text-[#37352f]"
                            }`}
                          >
                            {todo.text}
                          </span>

                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                            <button
                              onClick={() => deleteTodo(todo.id)}
                              className="p-1.5 rounded-md hover:bg-red-50 text-[#91918e] hover:text-red-500 border border-transparent hover:border-red-100"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 mt-1.5">
                          <button
                            onClick={() =>
                              setActiveMenu(
                                activeMenu === todo.id ? null : todo.id
                              )
                            }
                            className="px-2 py-0.5 text-[10px] font-bold rounded-full text-white shadow-sm"
                            style={{ background: cat.gradient }}
                          >
                            {cat.name}
                          </button>
                          {activeMenu === todo.id && (
                            <div className="absolute left-16 mt-6 w-40 bg-white rounded-lg shadow-2xl border border-[#ececeb] z-50 p-1">
                              {customCategories.map((c) => (
                                <div
                                  key={c.id}
                                  onClick={() => changeCategory(todo.id, c.id)}
                                  className="flex items-center gap-2 px-2 py-1.5 text-[11px] hover:bg-[#f1f1f0] rounded cursor-pointer transition-colors"
                                >
                                  <div
                                    className="w-2 h-2 rounded-full"
                                    style={{ background: c.gradient }}
                                  />
                                  {c.name}
                                </div>
                              ))}
                            </div>
                          )}

                          {todo.links.length > 0 && (
                            <div className="flex items-center gap-1 text-[10px] font-bold text-[#91918e] bg-white border border-[#ececeb] px-1.5 py-0.5 rounded">
                              <LinkIcon size={10} /> {todo.links.length} links
                            </div>
                          )}

                          {todo.subTasks.length > 0 && (
                            <div className="flex items-center gap-2 min-w-[60px]">
                              <div className="flex-1 h-1 bg-[#f1f1f0] rounded-full overflow-hidden max-w-[40px]">
                                <div
                                  className="h-full bg-green-500 transition-all"
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                              <span className="text-[10px] font-bold text-[#91918e]">
                                {completedCount}/{todo.subTasks.length}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Expanded Detail View */}
                    {expandedTasks.has(todo.id) && (
                      <div className="mt-6 ml-14 animate-in fade-in duration-300">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          {/* Sub Tasks Section */}
                          <div className="space-y-4">
                            <h4 className="text-[11px] font-bold text-[#91918e] uppercase tracking-wider flex items-center gap-2">
                              <CheckCircle2 size={12} /> Tasks
                            </h4>
                            <div className="space-y-2">
                              {todo.subTasks.map((st) => (
                                <div
                                  key={st.id}
                                  className="flex items-center gap-3 group/st"
                                >
                                  <input
                                    type="checkbox"
                                    checked={st.completed}
                                    onChange={() =>
                                      toggleSubTask(todo.id, st.id)
                                    }
                                    className="w-4 h-4 rounded-md border-[#e1e1e1] text-[#37352f] focus:ring-0 checked:bg-[#37352f]"
                                  />
                                  <span
                                    className={`text-[13px] font-medium ${
                                      st.completed
                                        ? "line-through text-[#91918e]"
                                        : "text-[#37352f]"
                                    }`}
                                  >
                                    {st.text}
                                  </span>
                                </div>
                              ))}
                              <div className="flex items-center gap-2 pt-2">
                                <Plus size={14} className="text-[#91918e]" />
                                <input
                                  type="text"
                                  placeholder="New sub-task..."
                                  className="flex-1 bg-transparent border-none text-[13px] focus:ring-0 focus:outline-none placeholder:text-[#91918e]/40 p-0"
                                  value={newSubTask[todo.id] || ""}
                                  onChange={(e) =>
                                    setNewSubTask({
                                      ...newSubTask,
                                      [todo.id]: e.target.value,
                                    })
                                  }
                                  onKeyDown={(e) =>
                                    e.key === "Enter" &&
                                    addManualSubTask(todo.id)
                                  }
                                />
                              </div>
                            </div>
                          </div>

                          {/* Links Section */}
                          <div className="space-y-4">
                            <h4 className="text-[11px] font-bold text-[#91918e] uppercase tracking-wider flex items-center gap-2">
                              <LinkIcon size={12} /> Reference Links
                            </h4>
                            <div className="space-y-2">
                              {todo.links.map((link) => (
                                <div
                                  key={link.id}
                                  className="flex items-center justify-between group/link bg-[#fcfcfb] border border-[#ececeb] p-2 rounded-lg hover:border-blue-200 transition-all"
                                >
                                  <a
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 min-w-0"
                                  >
                                    <div className="p-1.5 bg-white rounded shadow-sm text-blue-500">
                                      <ExternalLink size={12} />
                                    </div>
                                    <span className="text-[13px] font-medium text-[#37352f] truncate hover:underline">
                                      {link.title}
                                    </span>
                                  </a>
                                  <button
                                    onClick={() => deleteLink(todo.id, link.id)}
                                    className="opacity-0 group-hover/link:opacity-100 p-1 text-[#91918e] hover:text-red-500"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              ))}

                              <div className="p-3 bg-white border border-dashed border-[#ececeb] rounded-lg space-y-2">
                                <input
                                  type="text"
                                  placeholder="Link Title (e.g. Design Doc)"
                                  className="w-full bg-transparent border-none text-[12px] focus:ring-0 focus:outline-none p-0"
                                  value={newLink[todo.id]?.title || ""}
                                  onChange={(e) =>
                                    setNewLink({
                                      ...newLink,
                                      [todo.id]: {
                                        ...(newLink[todo.id] || { url: "" }),
                                        title: e.target.value,
                                      },
                                    })
                                  }
                                />
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    placeholder="Paste URL..."
                                    className="flex-1 bg-transparent border-none text-[11px] font-mono focus:ring-0 focus:outline-none text-blue-500 p-0"
                                    value={newLink[todo.id]?.url || ""}
                                    onChange={(e) =>
                                      setNewLink({
                                        ...newLink,
                                        [todo.id]: {
                                          ...(newLink[todo.id] || {
                                            title: "",
                                          }),
                                          url: e.target.value,
                                        },
                                      })
                                    }
                                    onKeyDown={(e) =>
                                      e.key === "Enter" &&
                                      addManualLink(todo.id)
                                    }
                                  />
                                  <button
                                    onClick={() => addManualLink(todo.id)}
                                    className="p-1 text-blue-500 hover:bg-blue-50 rounded-md transition-colors"
                                  >
                                    <PlusCircle size={16} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
  count?: number;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  icon,
  label,
  active,
  onClick,
  count,
}) => {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-lg transition-all group ${
        active
          ? "bg-[#ebeaea] text-[#37352f]"
          : "hover:bg-[#ebeaea] text-[#6b6b6b] hover:text-[#37352f]"
      }`}
    >
      <span
        className={`transition-all ${
          active ? "scale-110" : "text-[#91918e] group-hover:text-[#37352f]"
        }`}
      >
        {icon}
      </span>
      <span
        className={`text-[13px] font-semibold flex-1 text-left tracking-tight ${
          active ? "text-[#37352f]" : ""
        }`}
      >
        {label}
      </span>
      {count !== undefined && count > 0 && (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#e1e1e1] text-[#6b6b6b]">
          {count}
        </span>
      )}
    </button>
  );
};

export default App;
