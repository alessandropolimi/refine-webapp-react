// Login screen component used for user authentication

import React, { useState } from "react";

// Styles used by the login screen layout and elements
const styles = {
  screenCenter: {
    minHeight: "100vh",
    width: "100vw",
    background:
      "radial-gradient(circle at 50% 35%, #ffffff 0%, #f2f2f2 55%, #eeeeee 100%)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    background: "#fff",
    padding: "44px 54px",
    borderRadius: 10,
    width: 430,
    boxShadow: "0 10px 30px rgba(0,0,0,0.18)",
    display: "flex",
    flexDirection: "column",
    gap: 10,
    textAlign: "left",
  },
  title: {
    fontSize: 34,
    fontWeight: 700,
    color: "#333",
    margin: 0,
  },
  titleLine: {
    height: 1,
    background: "#d7d7d7",
    margin: "10px 0 18px",
  },
  label: {
    fontSize: 15,
    color: "#666",
    marginTop: 10,
    marginBottom: 6,
  },
  inputWrap: {
    position: "relative",
    width: "100%",
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 6,
    border: "1px solid #cfcfcf",
    background: "#fff9c8",
    outline: "none",
    fontSize: 14,
    color: "#333",
    boxSizing: "border-box",
  },
  showBtn: {
    position: "absolute",
    right: 10,
    top: "50%",
    transform: "translateY(-50%)",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    color: "#666",
    fontSize: 14,
    padding: 0,
  },
  btnPrimary: {
    marginTop: 18,
    width: 110,
    backgroundColor: "#ff2d55",
    color: "#fff",
    border: "none",
    padding: "10px 14px",
    borderRadius: 4,
    cursor: "pointer",
    fontWeight: 600,
  },
  bottomText: {
    marginTop: 26,
    textAlign: "center",
    color: "#6b21a8",
    fontSize: 15,
  },
  linkBtn: {
    border: "none",
    background: "transparent",
    color: "#6b21a8",
    cursor: "pointer",
    fontSize: 15,
    padding: 0,
    textDecoration: "none",
  },
  error: {
    color: "#d32f2f",
    fontWeight: 700,
    marginTop: 6,
    marginBottom: 6,
  },
};

// Handles user login and navigation to other screens
export default function LoginScreen({
  username,
  password,
  setUsername,
  setPassword,
  setCurso,
  setGenero,
  setEdad,
  goToDashboard,
  goToRegister,
}) {
  // Stores login error message
  const [error, setError] = useState("");

  // Controls password visibility
  const [showPass, setShowPass] = useState(false);

  // Sends login data to backend and handles response
  async function handleLogin(e) {
    e.preventDefault();

    const res = await fetch("http://localhost/api/login.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();

    if (data.status === "ok") {
      setCurso(data.curso);
      setGenero(data.genero);
      setEdad(data.edad);
      goToDashboard();
      return;
    }

    setError(data.message);
  }

  return (
    <div style={styles.screenCenter}>
      <form onSubmit={handleLogin} style={styles.card}>
        <h2 style={styles.title}>Log In</h2>
        <div style={styles.titleLine} />

        {error && <div style={styles.error}>{error}</div>}

        <div style={styles.label}>Username:</div>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={styles.input}
        />

        <div style={styles.label}>Password:</div>
        <div style={styles.inputWrap}>
          <input
            type={showPass ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ ...styles.input, paddingRight: 58 }}
          />
          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            style={styles.showBtn}
            aria-label="Show password"
          >
            Show
          </button>
        </div>

        <button type="submit" style={styles.btnPrimary}>
          Log In
        </button>

        <div style={styles.bottomText}>
          Don&apos;t have an account?{" "}
          <button type="button" onClick={goToRegister} style={styles.linkBtn}>
            Sign Up
          </button>
        </div>
      </form>
    </div>
  );
}
