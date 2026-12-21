
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { get, post } from "../api.js";
import Icon from "../components/Icon.jsx";

function niceDate(d) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

export default function Groups() {
  const [groups, setGroups] = useState(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  function loadGroups() {
    get("/group")
      .then(setGroups)
      .catch(err => setError(err.message));
  }

  useEffect(() => {
    loadGroups();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setCreating(true);

    try {
      await post("/group/create", { name });
      setName("");
      loadGroups();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  function focusInput() {
    document.getElementById("new-group-input").focus();
  }

  return (
    <main className="groups-page fade-in">

      <section className="groups-hero">
        <div className="hero-eyebrow">
          <span className="hero-dot"></span>
          YOUR SPACE
        </div>

        <h1>
          Your <span className="gradient-text">groups</span>
        </h1>

        <p>Good times are better when expenses are shared.</p>
      </section>

      <form className="create-group" onSubmit={handleCreate}>
        <div className="create-icon">
          <Icon name="folder" size={22} />
        </div>

        <input
          id="new-group-input"
          placeholder="Give your group a name..."
          value={name}
          onChange={e => setName(e.target.value)}
          required
        />

        <button className="create-btn" disabled={creating}>
          <Icon name="plus" size={19} />
          {creating ? "Creating..." : "Create group"}
        </button>
      </form>

      {error && <div className="error-box">{error}</div>}

      <section className="collections-section">

        <div className="collections-heading">
          <div>
            <h2>
              Your <span className="gradient-text">collections</span>
            </h2>
            <p>All your groups in one place.</p>
          </div>

          {groups && groups.length > 0 && (
            <span className="group-count">
              {groups.length} {groups.length === 1 ? "group" : "groups"}
            </span>
          )}
        </div>

        {groups === null && !error && (
          <div className="groups-grid">
            <div className="group-skeleton" />
            <div className="group-skeleton" />
            <div className="group-skeleton" />
          </div>
        )}

        {groups && groups.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">
              <Icon name="users" size={30} />
            </div>

            <h3>No groups yet</h3>
            <p>
              Your shared expenses will live here.
              Create your first group to get started.
            </p>

            <button onClick={focusInput} type="button">
              <Icon name="plus" size={17} />
              Create your first group
            </button>
          </div>
        )}

        {groups && groups.length > 0 && (
          <div className="groups-grid">

            {groups.map((g, i) => (
              <Link
                to={`/groups/${g._id}`}
                key={g._id}
                className={`group-card card-color-${i % 4}`}
              >
                <div className="group-card-top">
                  <div className="group-avatar">
                    {g.name.charAt(0).toUpperCase()}
                  </div>

                  <span className="group-arrow">
                    <Icon name="arrow" size={19} />
                  </span>
                </div>

                <h3>{g.name}</h3>

                <div className="group-card-meta">
                  <span>
                    <Icon name="users" size={15} />
                    {g.members.length} members
                  </span>

                  {g.createdAt && (
                    <span>
                      <Icon name="calendar" size={15} />
                      {niceDate(g.createdAt)}
                    </span>
                  )}
                </div>
              </Link>
            ))}

            <button
              type="button"
              className="new-group-card"
              onClick={focusInput}
            >
              <span className="new-group-plus">
                <Icon name="plus" size={24} />
              </span>
              <b>Create another group</b>
              <small>Bring everyone together</small>
            </button>

          </div>
        )}

      </section>
    </main>
  );
}

