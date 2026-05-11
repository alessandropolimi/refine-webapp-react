// Screen shown the first time a user logs in to complete profile data

import { useState } from "react";

export default function FirstTimeScreen({
  userId,
  setCurso,
  setGenero,
  setEdad,
  goToDashboard
}) {
  // Local state for user profile inputs
  const [cursoInput, setCursoInput] = useState("");
  const [generoInput, setGeneroInput] = useState("");
  const [edadInput, setEdadInput] = useState("");

  // Saves user profile data in backend and app state
  async function handleSave() {
    await fetch("http://localhost/api/update_user.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: userId,
        curso: cursoInput,
        genero: generoInput,
        edad: edadInput
      })
    });

    setCurso(cursoInput);
    setGenero(generoInput);
    setEdad(edadInput);

    goToDashboard();
  }

  return (
    <div style={{ padding: 40, textAlign: "center" }}>
      <h2>Complete Your Profile</h2>

      <label>Curso:</label>
      <input
        value={cursoInput}
        onChange={(e) => setCursoInput(e.target.value)}
        style={{ display: "block", margin: "10px auto", padding: 8 }}
      />

      <label>Género:</label>
      <select
        value={generoInput}
        onChange={(e) => setGeneroInput(e.target.value)}
        style={{ display: "block", margin: "10px auto", padding: 8 }}
      >
        <option value="">Selecciona</option>
        <option value="chico">Chico</option>
        <option value="chica">Chica</option>
        <option value="otro">Otro</option>
      </select>

      <label>Edad:</label>
      <input
        type="number"
        value={edadInput}
        onChange={(e) => setEdadInput(e.target.value)}
        style={{ display: "block", margin: "10px auto", padding: 8 }}
      />

      <button
        onClick={handleSave}
        style={{
          marginTop: 20,
          padding: "10px 20px",
          background: "#06b6d4",
          color: "white",
          border: "none",
          borderRadius: 6,
          cursor: "pointer"
        }}
      >
        Save
      </button>
    </div>
  );
}
