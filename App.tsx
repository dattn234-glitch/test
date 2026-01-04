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
  const [editingTodoTag, setEditingTodoTag] = useState<string | null>(null);
  const [editingTodoTagValue, setEditingTodoTagValue] = useState("");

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

  const updateTodoTag = (todoId: string, newTag: string) => {
    if (!newTag.trim()) return;
    const existingCat = customCategories.find(
      (cat) => cat.name.toLowerCase() === newTag.trim().toLowerCase()
    );
    if (existingCat) {
      changeCategory(todoId, existingCat.id);
    } else {
      const newCatId = newTag.toLowerCase().replace(/\s/g, "-");
      setCustomCategories([
        ...customCategories,
        { id: newCatId, name: newTag.trim(), gradient: getRandomGradient() },
      ]);
      changeCategory(todoId, newCatId);
    }
    setEditingTodoTag(null);
  };

  const deleteSubTask = (todoId: string, subTaskId: string) => {
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id === todoId) {
          return {
            ...t,
            subTasks: t.subTasks.filter((st) => st.id !== subTaskId),
          };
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
    if (!data?.url?.trim()) return;

    let url = data.url;
    if (!url.startsWith("http")) url = "https://" + url;

    setTodos((prev) =>
      prev.map((t) => {
        if (t.id === todoId) {
          return {
            ...t,
            links: [
              ...t.links,
              { id: crypto.randomUUID(), title: data.title?.trim() || url, url },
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
    <div className="min-h-screen bg-[#fafafa] text-[#37352f]">
      {/* Header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-20 border-b border-[#e3e2e0]">
        <div className="max-w-3xl mx-auto px-6 py-3">
          <div className="flex items-center justify-end gap-4">
            {/* Search */}
            <div className="relative w-full max-w-xs">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91918e]"
                size={14}
              />
              <input
                type="text"
                placeholder="Search..."
                className="w-full bg-[#f7f6f3] border-none rounded-md pl-9 pr-3 py-1.5 text-sm focus:bg-white focus:ring-0 outline-none transition-all placeholder:text-[#91918e]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-6 py-6">
        {/* Quick Add Form */}
        <form onSubmit={addTodo} className="mb-4">
          <div className="bg-white rounded-lg border border-[#e3e2e0] hover:border-[#d0d0d0] transition-all">
            <div className="flex items-center gap-2 px-3 py-2.5">
              <input
                type="text"
                placeholder="Add a task..."
                className="flex-1 bg-transparent border-none text-sm focus:ring-0 focus:outline-none placeholder:text-[#9b9a97] text-[#37352f]"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
              <div className="flex items-center gap-1.5">
                {customCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setInputCategory(cat.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-all ${
                      inputCategory === cat.id
                        ? "text-[#37352f]"
                        : "text-[#9b9a97] hover:text-[#37352f]"
                    }`}
                    style={{
                      backgroundColor: inputCategory === cat.id ? cat.gradient : "transparent",
                    }}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </form>

        {/* Task List */}
        <div className="space-y-1">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-16 text-[#9b9a97]">
              <p className="text-sm">No tasks</p>
            </div>
          ) : (
            filteredTodos.map((todo) => {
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
              const isExpanded = expandedTasks.has(todo.id);

              return (
                <div
                  key={todo.id}
                  className="group"
                >
                  {/* Task Header */}
                  <div
                    onClick={() => toggleExpand(todo.id)}
                    className="flex items-start gap-2 px-2 py-1.5 hover:bg-[#f7f6f3] rounded cursor-pointer transition-all"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpand(todo.id);
                      }}
                      className="p-0.5 mt-0.5 hover:bg-[#e3e2e0] rounded transition-all flex-shrink-0"
                    >
                      {isExpanded ? (
                        <ChevronDown size={16} className="text-[#9b9a97]" />
                      ) : (
                        <ChevronRight size={16} className="text-[#9b9a97]" />
                      )}
                    </button>

                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onClick={(e) => e.stopPropagation()}
                      onChange={() => toggleTodo(todo.id)}
                      className="w-4 h-4 mt-1 rounded border border-[#d0d0d0] text-[#37352f] focus:ring-0 cursor-pointer transition-all flex-shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`text-sm transition-all ${
                            todo.completed
                              ? "line-through text-[#9b9a97]"
                              : "text-[#37352f]"
                          }`}
                        >
                          {todo.text}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteTodo(todo.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-[#ffe2dd] rounded text-[#9b9a97] hover:text-[#e03e3e] transition-all flex-shrink-0"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        {editingTodoTag === todo.id ? (
                          <input
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                            type="text"
                            value={editingTodoTagValue}
                            onChange={(e) => setEditingTodoTagValue(e.target.value)}
                            onBlur={() => {
                              updateTodoTag(todo.id, editingTodoTagValue);
                            }}
                            onKeyDown={(e) => {
                              e.stopPropagation();
                              if (e.key === "Enter") {
                                updateTodoTag(todo.id, editingTodoTagValue);
                              }
                              if (e.key === "Escape") setEditingTodoTag(null);
                            }}
                            className="px-2 py-0.5 text-xs rounded border border-blue-400 outline-none"
                            style={{ backgroundColor: cat.gradient }}
                          />
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingTodoTag(todo.id);
                              setEditingTodoTagValue(cat.name);
                            }}
                            className="px-2 py-0.5 text-xs font-medium rounded text-[#37352f] hover:bg-opacity-80 transition-all"
                            style={{ backgroundColor: cat.gradient }}
                          >
                            {cat.name}
                          </button>
                        )}

                        {todo.subTasks.length > 0 && (
                          <span className="text-xs text-[#9b9a97]">
                            {completedCount}/{todo.subTasks.length}
                          </span>
                        )}

                        {todo.links.length > 0 && (
                          <span className="text-xs text-[#9b9a97] flex items-center gap-0.5">
                            <LinkIcon size={10} /> {todo.links.length}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="ml-6 mt-1 mb-2 space-y-3">
                      <div className="grid grid-cols-2 gap-4">
                        {/* Sub Tasks */}
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-[#9b9a97] mb-2 px-2">Tasks</div>
                          <div className="space-y-1">
                            {todo.subTasks.map((st) => (
                              <div
                                key={st.id}
                                className="group/sub flex items-center gap-2 px-2 py-1 hover:bg-[#f7f6f3] rounded transition-all"
                              >
                                <input
                                  type="checkbox"
                                  checked={st.completed}
                                  onChange={() => toggleSubTask(todo.id, st.id)}
                                  className="w-3.5 h-3.5 rounded border border-[#d0d0d0] text-[#37352f] focus:ring-0 cursor-pointer"
                                />
                                <span
                                  className={`flex-1 text-sm ${
                                    st.completed
                                      ? "line-through text-[#9b9a97]"
                                      : "text-[#37352f]"
                                  }`}
                                >
                                  {st.text}
                                </span>
                                <button
                                  onClick={() => deleteSubTask(todo.id, st.id)}
                                  className="opacity-0 group-hover/sub:opacity-100 p-0.5 text-[#9b9a97] hover:text-[#e03e3e] transition-all"
                                >
                                  <X size={12} />
                                </button>
                              </div>
                            ))}
                            <div className="flex items-center gap-2 px-2 py-1">
                              <Plus size={14} className="text-[#9b9a97]" />
                              <input
                                type="text"
                                placeholder="Add a sub-task"
                                className="flex-1 bg-transparent border-none text-sm focus:ring-0 focus:outline-none placeholder:text-[#9b9a97]"
                                value={newSubTask[todo.id] || ""}
                                onChange={(e) =>
                                  setNewSubTask({
                                    ...newSubTask,
                                    [todo.id]: e.target.value,
                                  })
                                }
                                onKeyDown={(e) =>
                                  e.key === "Enter" && addManualSubTask(todo.id)
                                }
                              />
                            </div>
                          </div>
                        </div>

                        {/* Links */}
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-[#9b9a97] mb-2 px-2">Links</div>
                          <div className="space-y-1">
                            {todo.links.map((link) => (
                              <div
                                key={link.id}
                                className="group/link flex items-center gap-2 px-2 py-1 hover:bg-[#f7f6f3] rounded transition-all"
                              >
                                <ExternalLink size={12} className="text-[#9b9a97] flex-shrink-0" />
                                <a
                                  href={link.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex-1 text-sm text-[#37352f] hover:underline truncate"
                                >
                                  {link.title || link.url}
                                </a>
                                <button
                                  onClick={() => deleteLink(todo.id, link.id)}
                                  className="opacity-0 group-hover/link:opacity-100 p-0.5 text-[#9b9a97] hover:text-[#e03e3e] transition-all"
                                >
                                  <X size={12} />
                                </button>
                              </div>
                            ))}
                            <div className="px-2 py-1 space-y-1">
                              <input
                                type="text"
                                placeholder="Link title (optional)"
                                className="w-full bg-transparent border-none text-sm focus:ring-0 focus:outline-none placeholder:text-[#9b9a97] px-0 py-0.5"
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
                                  placeholder="Paste link..."
                                  className="flex-1 bg-transparent border-none text-sm focus:ring-0 focus:outline-none placeholder:text-[#9b9a97] px-0 py-0.5"
                                  value={newLink[todo.id]?.url || ""}
                                  onChange={(e) =>
                                    setNewLink({
                                      ...newLink,
                                      [todo.id]: {
                                        ...(newLink[todo.id] || { title: "" }),
                                        url: e.target.value,
                                      },
                                    })
                                  }
                                  onKeyDown={(e) =>
                                    e.key === "Enter" && addManualLink(todo.id)
                                  }
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
