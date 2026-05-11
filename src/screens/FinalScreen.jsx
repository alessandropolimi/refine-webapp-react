// Final screen of the survey where the user provides a final trust rating

import { useState } from "react";
import aiLogo from "../assets/ai.png";
import angryIcon from "../assets/icons/vote_0.svg";
import sadIcon from "../assets/icons/vote_1.svg";
import neutralIcon from "../assets/icons/vote_2.svg";
import happyIcon from "../assets/icons/vote_3.svg";
import veryhappyIcon from "../assets/icons/vote_4.svg";

export default function FinalScreen({
  username,
  surveyId,
  setSurveyId,
  goBack,
  finish,
}) {
  // Stores the selected rating value
  const [selectedIcon, setSelectedIcon] = useState(null);

  // Sends the final trust value to the backend
  async function saveFinalRating() {
    if (!surveyId || selectedIcon === null) return;

    await fetch("http://localhost/api/save_answer.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        survey_id: surveyId,
        trust_after: selectedIcon,
      }),
    });
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        backgroundColor: "#ffffff",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <img
          src={aiLogo}
          alt="AI Logo"
          style={{ width: "70px", height: "37px" }}
        />

        <p style={{ color: "#666", marginTop: "6px" }}>
          Just one more step before concluding the survey!
        </p>

        <div
          style={{
            marginTop: "25px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            background: "#f9f9f9",
            border: "1px solid #ddd",
            borderRadius: "10px",
            padding: "12px 18px",
            boxShadow: "0 3px 6px rgba(0,0,0,0.05)",
          }}
        >
          <p
            style={{
              fontWeight: "500",
              color: "#333",
              marginRight: "10px",
            }}
          >
            After this survey how much do you trust AI models?
          </p>

          {[angryIcon, sadIcon, neutralIcon, happyIcon, veryhappyIcon].map(
            (icon, i) => (
              <button
                key={i}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                }}
                onClick={() => setSelectedIcon(i)}
              >
                <img
                  src={icon}
                  alt="rating"
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    border:
                      selectedIcon === i
                        ? "2px solid #4b4bff"
                        : "2px solid transparent",
                    transition: "all 0.2s ease",
                  }}
                />
              </button>
            )
          )}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: "30px",
          width: "80%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "14px",
        }}
      >
        {/* Navigate to previous screen */}
        <button
          onClick={goBack}
          style={{
            backgroundColor: "transparent",
            border: "1px solid #ccc",
            padding: "8px 18px",
            borderRadius: "6px",
            cursor: "pointer",
            color: "#4b4bff",
          }}
        >
          Back
        </button>

        <p style={{ color: "#666" }}>Exit (6/6)</p>

        {/* Save final rating and finish survey */}
        <button
          onClick={async () => {
            if (window._savingFinal) return;
            window._savingFinal = true;

            await saveFinalRating();
            finish();

            window._savingFinal = false;
          }}
          style={{
            background: "linear-gradient(90deg, #4b4bff, #ff3ac0)",
            color: "white",
            border: "none",
            padding: "10px 20px",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Finish
        </button>
      </div>
    </div>
  );
}
