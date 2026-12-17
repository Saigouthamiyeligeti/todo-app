import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/todos";
const FILTERS = ["All", "Active", "Done"];

// Sends a request and throws if the server reports an error
const request = async (url, method = "GET", body) => {
  const res = await fetch(url, {
    method,
    headers: body && { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} failed: ${res.status}`);
  return res.json();
};

const TodoList = ({ userId, onSwitch }) => {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sorted, setSorted] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Runs an API action and shows a message if it fails
  const run = async (action) => {
    try {
      setError("");
      await action();
    } catch (err) {
      console.error(err);
      setError("Couldn't reach the server. Check that `npm run server` is running, then try again.");
    }
  };

  useEffect(() => {
    run(async () => setTodos(await request(`${API_URL}?userId=${encodeURIComponent(`u_${userId}`)}`)))
      .finally(() => setLoading(false));
  }, [userId]);

  const addTodo = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    run(async () => {
      const created = await request(API_URL, "POST", { text: text.trim(), done: false, userId: `u_${userId}` });
      setTodos((list) => [...list, created]);
      setText("");
    });
  };

  const updateTodo = (id, changes) =>
    run(async () => {
      const updated = await request(`${API_URL}/${id}`, "PATCH", changes);
      setTodos((list) => list.map((t) => (t.id === id ? updated : t)));
      setEditId(null);
    });

  const saveEdit = (e) => {
    e.preventDefault();
    if (editText.trim()) updateTodo(editId, { text: editText.trim() });
  };

  const deleteTodo = (id) =>
    run(async () => {
      await request(`${API_URL}/${id}`, "DELETE");
      setTodos((list) => list.filter((t) => t.id !== id));
    });

  const clearDone = () => todos.filter((t) => t.done).forEach((t) => deleteTodo(t.id));

  const visible = todos.filter(
    (t) =>
      t.text.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "All" || (filter === "Done") === Boolean(t.done))
  );
  if (sorted) visible.sort((a, b) => a.text.localeCompare(b.text, undefined, { sensitivity: "base" }));

  const left = todos.filter((t) => !t.done).length;

  if (loading) return <h3>Loading...</h3>;

  return (
    <div style={styles.container}>
      <h2 style={styles.header}>📝 My React Todo App</h2>

      <div style={{ ...styles.row, justifyContent: "space-between", alignItems: "center" }}>
        <span>Signed in as <strong>{userId}</strong></span>
        <button style={styles.button("#777")} onClick={onSwitch}>Logout</button>
      </div>

      {error && <p role="alert" style={styles.error}>{error}</p>}

      <form style={styles.row} onSubmit={addTodo}>
        <input style={styles.input} value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Enter todo" aria-label="New todo" />
        <button style={styles.button("#1e7e34")}>Add</button>
      </form>

      <div style={styles.row}>
        <input style={styles.input} value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search todos..." aria-label="Search todos" />
      </div>

      <div style={styles.row}>
        {FILTERS.map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}
            style={styles.button(filter === f ? "#5b21b6" : "#777")}>
            {f}
          </button>
        ))}
        <button aria-pressed={sorted} onClick={() => setSorted(!sorted)}
          style={{ ...styles.button(sorted ? "#5b21b6" : "#777"), marginLeft: "auto" }}>
          Sort A–Z
        </button>
      </div>

      <ul style={styles.list}>
        {visible.length === 0 && (
          <li style={styles.item}>
            {todos.length === 0 ? "No todos yet. Add your first one above." : "No todos match."}
          </li>
        )}
        {visible.map((todo) =>
          todo.id === editId ? (
            <li key={todo.id}>
              <form style={styles.item} onSubmit={saveEdit}
                onKeyDown={(e) => e.key === "Escape" && setEditId(null)}>
                <input autoFocus style={styles.input} value={editText} aria-label="Edit todo"
                  onChange={(e) => setEditText(e.target.value)} />
                <button style={styles.button("#1e7e34")}>Save</button>
                <button type="button" style={styles.button("#777")} onClick={() => setEditId(null)}>Cancel</button>
              </form>
            </li>
          ) : (
            <li key={todo.id} style={styles.item}>
              <label style={styles.label}>
                <input type="checkbox" checked={Boolean(todo.done)}
                  onChange={() => updateTodo(todo.id, { done: !todo.done })} />
                <span style={todo.done ? styles.done : undefined}>{todo.text}</span>
              </label>
              <button style={styles.button("#340af0")}
                onClick={() => { setEditId(todo.id); setEditText(todo.text); }}>Edit</button>
              <button style={styles.button("#c82333")} onClick={() => deleteTodo(todo.id)}>Delete</button>
            </li>
          )
        )}
      </ul>

      <div style={{ ...styles.row, justifyContent: "space-between", alignItems: "center", marginBottom: 0 }}>
        <span>{left} {left === 1 ? "todo" : "todos"} left</span>
        {todos.length > left && (
          <button style={styles.button("#777")} onClick={clearDone}>Clear done</button>
        )}
      </div>
    </div>
  );
};

// Remembers the chosen name in this browser
const TodoApp = () => {
  const [userId, setUserId] = useState(() => localStorage.getItem("todoUser") || "");
  const [name, setName] = useState("");

  const signIn = (e) => {
    e.preventDefault();
    const id = name.trim().toLowerCase(); // "Ravi" and "ravi" share one list
    if (!id) return;
    localStorage.setItem("todoUser", id);
    setUserId(id);
    setName("");
  };

  const switchUser = () => {
    localStorage.removeItem("todoUser");
    setUserId("");
  };

  if (userId) return <TodoList key={userId} userId={userId} onSwitch={switchUser} />;

  return (
    <div style={styles.container}>
      <h2 style={styles.header}>Who's using the todo app?</h2>
      <form style={styles.row} onSubmit={signIn}>
        <input autoFocus style={styles.input} value={name} onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name" aria-label="Your name" />
        <button style={styles.button("#1e7e34")}>Continue</button>
      </form>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: 600, margin: "50px auto", padding: 20, borderRadius: 10,
    backgroundColor: "#f5f5f5", color: "#222", fontFamily: "Arial, sans-serif",
    boxShadow: "0 0 15px rgba(118, 30, 218, 0.62)", textAlign: "left",
  },
  header: { textAlign: "center" },
  row: { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 15 },
  input: { flex: 1, minWidth: 0, padding: 10, borderRadius: 20, border: "1px solid #ccc", fontSize: 16 },
  button: (color) => ({
    padding: "8px 14px", backgroundColor: color, color: "#fff",
    border: "none", borderRadius: 5, cursor: "pointer",
  }),
  list: { listStyle: "none", padding: 0, backgroundColor: "#fff", borderRadius: 5 },
  item: { display: "flex", gap: 8, alignItems: "center", padding: 10, borderBottom: "1px solid #eee" },
  label: { flex: 1, display: "flex", gap: 10, alignItems: "center", overflowWrap: "anywhere" },
  done: { textDecoration: "line-through", color: "#777" },
  error: { padding: 10, borderRadius: 5, backgroundColor: "#fdecea", color: "#8a1c13" },
};

export default TodoApp;