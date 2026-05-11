// Dashboard screen: shows existing surveys and allows creating a new one

import { useState, useEffect } from "react";
import favicon from "../assets/favicon.svg";

export default function DashboardScreen({
  username,
  password,
  curso,
  genero,
  edad,
  surveyId,
  setSurveyId,
  goToLogin,
  goToSurvey,
}) {
  // Stores surveys loaded from backend
  const [surveys, setSurveys] = useState([]);
  const [loadingSurveys, setLoadingSurveys] = useState(false);

  // State for survey creation and error handling
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  // Load all surveys for the current user
  useEffect(() => {
    if (!username) return;

    setLoadingSurveys(true);
    fetch(
      `http://localhost/api/get_surveys.php?username=${encodeURIComponent(
        username
      )}`
    )
      .then((res) => res.json())
      .then((data) => setSurveys(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.error("Error loading surveys:", err);
        setSurveys([]);
      })
      .finally(() => setLoadingSurveys(false));
  }, [username]);

  // Creates a new survey in the backend
  async function handleNewSurvey() {
    if (creating) return;
    setError("");

    if (!username) {
      setError("Missing username");
      return;
    }

    try {
      setCreating(true);

      const res = await fetch("http://localhost/api/create_survey.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          password,
          curso,
          genero,
          edad,
        }),
      });

      const text = await res.text().catch(() => "");
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        throw new Error(
          "create_survey.php returned non-JSON: " + text.slice(0, 200)
        );
      }

      if (!res.ok) {
        throw new Error((data && data.error) || text || `HTTP ${res.status}`);
      }

      if (!data?.survey_id) {
        throw new Error("create_survey.php did not return survey_id");
      }

      setSurveyId(data.survey_id);
      goToSurvey();
    } catch (e) {
      setError(String(e?.message || e));
    } finally {
      setCreating(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        background: "#f6f7fb",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          background: "white",
          borderRadius: "12px",
          padding: "30px",
          width: "900px",
          maxWidth: "95vw",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <h2 style={{ margin: 0 }}>👤 {username || "admin"}</h2>

          <button
            onClick={goToLogin}
            style={{
              backgroundColor: "red",
              color: "white",
              border: "none",
              padding: "8px 12px",
              borderRadius: "999px",
              cursor: "pointer",
            }}
          >
            Log Out
          </button>
        </div>

        <h3 style={{ marginTop: 10 }}>Your surveys:</h3>

        {error && (
          <div
            style={{
              background: "#fee2e2",
              border: "1px solid #fecaca",
              color: "#991b1b",
              padding: "10px 12px",
              borderRadius: 8,
              marginBottom: 12,
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}

        {loadingSurveys ? (
          <p style={{ textAlign: "center", color: "#777" }}>Loading…</p>
        ) : surveys.length === 0 ? (
          <p style={{ textAlign: "center", color: "#777" }}>
            No surveys yet
          </p>
        ) : (
          <div
            style={{
              display: "flex",
              gap: 24,
              overflowX: "auto",
              padding: "20px 0",
            }}
          >
            {surveys.map((s) => (
              <div
                key={s.id}
                style={{
                  minWidth: 280,
                  background: "#fff",
                  borderRadius: "10px",
                  padding: "24px",
                  boxShadow: "0 8px 18px rgba(0,0,0,0.08)",
                  border: "1px solid #f1f1f1",
                }}
              >
                <h3
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    marginTop: 0,
                  }}
                >
                  <img
                    src={favicon}
                    alt="icon"
                    style={{ width: "26px", height: "26px" }}
                  />
                  Survey {s.id}
                </h3>

                <p style={{ color: "#444" }}>
                  Date: {s.date || "-"}
                </p>

                <button
                  onClick={() => {
                    setSurveyId(s.id);
                    goToSurvey();
                  }}
                  style={{
                    marginTop: 18,
                    width: "100%",
                    borderRadius: 8,
                    padding: "12px 0",
                    cursor: "pointer",
                    fontWeight: 800,
                    border: "2px solid #ff2d55",
                    background: "white",
                    color: "#ff2d55",
                  }}
                >
                  View
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={handleNewSurvey}
          disabled={creating}
          style={{
            marginTop: 10,
            backgroundColor: "#ff2d55",
            color: "white",
            border: "none",
            padding: "14px 18px",
            borderRadius: "14px",
            cursor: creating ? "not-allowed" : "pointer",
            fontWeight: 800,
          }}
        >
          {creating ? "Creating..." : "New Survey"}
        </button>
      </div>
    </div>
  );
}
