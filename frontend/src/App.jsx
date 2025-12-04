import { useEffect, useState } from "react";

function App() {
  const [quests, setQuests] = useState([]);
  const [loading, setLoading] = useState(true);

  // formular
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("EASY");
  const [xp, setXp] = useState(50);

  // filtru + search
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  // profil user
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  // --- load quests ---
  const loadQuests = () => {
    let url = "http://localhost:8080/api/quests";
    const params = [];
    if (statusFilter !== "ALL") {
      params.push(`status=${statusFilter}`);
    }
    if (searchTerm.trim() !== "") {
      params.push(`search=${encodeURIComponent(searchTerm.trim())}`);
    }
    if (params.length > 0) {
      url += "?" + params.join("&");
    }

    setLoading(true);
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setQuests(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error loading quests:", error);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadQuests();
  }, [statusFilter, searchTerm]);

  // --- load profile ---
  const loadProfile = () => {
    setProfileLoading(true);
    fetch("http://localhost:8080/api/profile")
      .then((res) => res.json())
      .then((data) => {
        setProfile(data);
        setProfileLoading(false);
      })
      .catch((error) => {
        console.error("Error loading profile:", error);
        setProfileLoading(false);
      });
  };

  useEffect(() => {
    loadProfile();
  }, []);

  // --- create quest ---
  const handleSubmit = (e) => {
    e.preventDefault();

    const newQuest = {
      title,
      description,
      difficulty,
      xp,
      status: "TODO",
    };

    fetch("http://localhost:8080/api/quests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newQuest),
    })
      .then((res) => res.json())
      .then((created) => {
        // reîncărcăm lista în funcție de filtrul curent
        loadQuests();
        setTitle("");
        setDescription("");
        setDifficulty("EASY");
        setXp(50);
      })
      .catch((error) => {
        console.error("Error creating quest:", error);
      });
  };

  // --- delete quest ---
  const handleDelete = (id) => {
    fetch(`http://localhost:8080/api/quests/${id}`, {
      method: "DELETE",
    })
      .then(() => {
        setQuests(quests.filter((q) => q.id !== id));
      })
      .catch((error) => {
        console.error("Error deleting quest:", error);
      });
  };

  // --- update status ---
  const updateStatus = (id, newStatus) => {
    fetch(`http://localhost:8080/api/quests/${id}/status?status=${newStatus}`, {
      method: "PATCH",
    })
      .then((res) => res.json())
      .then((updated) => {
        setQuests(quests.map((q) => (q.id === id ? updated : q)));
        // când un quest devine DONE, profilul e actualizat pe backend, deci îl reîncarc
        if (newStatus === "DONE") {
          loadProfile();
        }
      })
      .catch((error) => {
        console.error("Error updating status:", error);
      });
  };

  const resetProfile = () => {
    fetch("http://localhost:8080/api/profile/reset", {
      method: "POST",
    })
      .then((res) => res.json())
      .then((updated) => {
        setProfile(updated);
      })
      .catch((error) => {
        console.error("Error resetting profile:", error);
      });
  };

  const xpToNextLevel = profile ? 500 - (profile.totalXp % 500) : 0;
  const progressPercent = profile ? ((profile.totalXp % 500) / 500) * 100 : 0;

  return (
    <div className="app-container">
      <h1>Questify</h1>

      {/* PROFILE CARD */}
      <div className="card">
        {profileLoading ? (
          <p>Loading profile...</p>
        ) : (
          <>
            <div className="profile-header">
              <div>
                <h2>{profile.username}</h2>
                <div className="profile-xp">
                  Level <strong>{profile.level}</strong> ·{" "}
                  <strong>{profile.totalXp}</strong> XP total
                </div>
              </div>
              <button className="secondary" onClick={resetProfile}>
                Reset profile
              </button>
            </div>
            <div className="progress-bar">
              <div
                className="progress-bar-inner"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            <div className="helper-text">
              {xpToNextLevel === 0
                ? "You've just leveled up!"
                : `${xpToNextLevel} XP to next level`}
            </div>
          </>
        )}
      </div>

      {/* FILTERS */}
      <div className="card">
        <h2>Filters</h2>
        <div className="filter-row">
          <div>
            <label>Status:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All</option>
              <option value="TODO">TODO</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="DONE">Done</option>
            </select>
          </div>

          <div>
            <label>Search by title:</label>
            <input
              type="text"
              value={searchTerm}
              placeholder="e.g. Spring, React..."
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* FORM CARD */}
      <div className="card">
        <h2>Add new quest</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <label>Title:</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <label>Description:</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="form-row">
            <label>Difficulty:</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="EASY">EASY</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HARD">HARD</option>
            </select>
          </div>

          <div className="form-row">
            <label>XP:</label>
            <input
              type="number"
              value={xp}
              onChange={(e) => setXp(Number(e.target.value))}
              min={0}
            />
          </div>

          <button type="submit">Add Quest</button>
        </form>
      </div>

      {/* QUEST LIST */}
      <div className="card">
        <h2>Quests</h2>
        {loading ? (
          <p>Loading quests...</p>
        ) : quests.length === 0 ? (
          <p>No quests for this filter.</p>
        ) : (
          <ul className="quest-list">
            {quests.map((q) => (
              <li key={q.id} className="quest-item">
                <div className="quest-main">
                  <div className="quest-title">
                    {q.title}{" "}
                    <span
                      className={
                        "badge status " +
                        (q.status === "TODO"
                          ? "todo"
                          : q.status === "IN_PROGRESS"
                          ? "inprogress"
                          : "done")
                      }
                    >
                      {q.status.replace("_", " ")}
                    </span>
                  </div>
                  <div className="quest-meta">
                    <span
                      className={
                        "badge " +
                        (q.difficulty === "EASY"
                          ? "easy"
                          : q.difficulty === "MEDIUM"
                          ? "medium"
                          : "hard")
                      }
                    >
                      {q.difficulty}
                    </span>{" "}
                    · {q.xp} XP
                    {q.description && <> · {q.description}</>}
                  </div>
                </div>
                <div className="quest-actions">
                  {q.status === "TODO" && (
                    <button
                      className="secondary"
                      onClick={() => updateStatus(q.id, "IN_PROGRESS")}
                    >
                      Start
                    </button>
                  )}
                  {q.status !== "DONE" && (
                    <button
                      onClick={() => updateStatus(q.id, "DONE")}
                    >
                      Mark as done
                    </button>
                  )}
                  <button
                    className="danger"
                    onClick={() => handleDelete(q.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
