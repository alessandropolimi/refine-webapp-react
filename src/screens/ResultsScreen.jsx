import { useEffect, useState } from "react";

// Displays all answers of a completed survey
export default function ResultsScreen({ surveyId, goBack }) {
  // Stores all answers retrieved from the backend
  const [answers, setAnswers] = useState(null);

  // Load all survey answers when the component mounts
  useEffect(() => {
    async function load() {
      const res = await fetch(
        `http://localhost/api/get_all_answers.php?survey_id=${surveyId}`
      );
      const data = await res.json();
      setAnswers(data);
      console.log("📥 Full answers:", data);
    }
    load();
  }, [surveyId]);

  // Simple loading state while data is being fetched
  if (!answers) return <p>Loading...</p>;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f6f7fb",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px",
      }}
    >
      <div
        style={{
          background: "white",
          padding: "25px",
          borderRadius: "12px",
          width: "500px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        }}
      >
        <h2 style={{ textAlign: "center" }}>
          Survey #{surveyId} Results
        </h2>

        {/* Loop through all survey pages */}
        {Array.from({ length: 7 }).map((_, i) => {
          const p = i + 1;
          const q1 = answers[`p${p}_q1`];
          const q2 = answers[`p${p}_q2`];

          return (
            <div
              key={i}
              style={{
                marginTop: "20px",
                padding: "15px",
                borderRadius: "10px",
                background: "#f9f9f9",
                border: "1px solid #ddd",
              }}
            >
              <h3>Page {p}</h3>

              <p>
                <strong>Question 1:</strong>{" "}
                {q1 === null ? "No answer" : q1}
              </p>

              <p>
                <strong>Question 2:</strong>{" "}
                {q2 === null ? "No answer" : q2}
              </p>
            </div>
          );
        })}

        {/* Back to previous screen */}
        <button
          onClick={goBack}
          style={{
            marginTop: "20px",
            padding: "10px",
            backgroundColor: "#06b6d4",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            width: "100%",
          }}
        >
          ← Back
        </button>
      </div>
    </div>
  );
}
