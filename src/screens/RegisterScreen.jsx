import { useState } from "react";

const styles = {
  screenCenter: {
    minHeight: "100vh",
    width: "100vw",
    background:
      "radial-gradient(circle at 50% 35%, #ffffff 0%, #f2f2f2 55%, #eeeeee 100%)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  card: {
    background: "#fff",
    padding: "44px 54px",
    borderRadius: 10,
    width: 430,
    maxWidth: "95vw",
    boxShadow: "0 10px 30px rgba(0,0,0,0.18)",
    display: "flex",
    flexDirection: "column",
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
    marginTop: 16,
    marginBottom: 6,
  },
  helpText: {
    fontSize: 12,
    color: "#888",
    marginTop: 6,
    lineHeight: 1.25,
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 6,
    border: "1px solid #cfcfcf",
    background: "#ffffff",
    outline: "none",
    fontSize: 14,
    color: "#333",
    boxSizing: "border-box",
  },
  inputYellow: {
    background: "#fff9c8",
  },
  row: {
    display: "flex",
    gap: 18,
    alignItems: "flex-start",
  },
  col: {
    flex: 1,
  },
  smallInput: {
    width: 110,
  },
  select: {
    width: 160,
  },
  inputWrap: {
    position: "relative",
    width: "100%",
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
  link: {
    marginTop: 14,
    color: "#2b4bd8",
    fontSize: 15,
    cursor: "pointer",
    background: "transparent",
    border: "none",
    padding: 0,
    textAlign: "left",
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
    marginTop: 8,
    marginBottom: 6,
  },
};

export default function RegisterScreen({
  goToLogin,
  setUsername,
  setPassword,
  setCurso,
  setGenero,
  setEdad,
  goToDashboard,
}) {
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [cursoInput, setCursoInput] = useState("");
  const [generoInput, setGeneroInput] = useState("");
  const [edadInput, setEdadInput] = useState("");
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);

  async function handleRegister(e) {
    e.preventDefault();

    const res = await fetch("http://localhost/api/register.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: usernameInput,
        password: passwordInput,
        curso: cursoInput,
        genero: generoInput,
        edad: edadInput,
      }),
    });

    const data = await res.json();

    if (data.status === "ok") {
      setUsername(usernameInput);
      setPassword(passwordInput);
      setCurso(cursoInput);
      setGenero(generoInput);
      setEdad(edadInput);
      goToDashboard();
    } else {
      setError(data.message);
    }
  }

  return (
    <div style={styles.screenCenter}>
      <form onSubmit={handleRegister} style={styles.card}>
        <h2 style={styles.title}>Sign Up</h2>
        <div style={styles.titleLine} />

        {error && <div style={styles.error}>{error}</div>}

        {/* Username */}
        <div style={styles.label}>Username (*) :</div>
        <input
          value={usernameInput}
          onChange={(e) => setUsernameInput(e.target.value)}
          style={{ ...styles.input, ...styles.inputYellow }}
        />
        <div style={styles.helpText}>
          Max 64 characters.
          <br />
          Only lowercase letters, numbers, "." and "_".
        </div>

        {/* Course */}
        <div style={styles.label}>Course of study (*) :</div>
        <input
          value={cursoInput}
          onChange={(e) => setCursoInput(e.target.value)}
          style={styles.input}
        />

        {/* Age + Gender */}
        <div style={{ ...styles.row, marginTop: 10 }}>
          <div style={styles.col}>
            <div style={styles.label}>Age:</div>
            <input
              type="number"
              value={edadInput}
              onChange={(e) => setEdadInput(e.target.value)}
              style={{ ...styles.input, ...styles.smallInput }}
            />
          </div>

          <div style={styles.col}>
            <div style={styles.label}>Gender:</div>
            <select
              value={generoInput}
              onChange={(e) => setGeneroInput(e.target.value)}
              style={{ ...styles.input, ...styles.select }}
            >
              <option value="">Prefer not to say</option>
              <option value="chico">Male</option>
              <option value="chica">Female</option>
              <option value="otro">Other</option>
            </select>
          </div>
        </div>

        {/* Password */}
        <div style={styles.label}>Password (*) :</div>
        <div style={styles.inputWrap}>
          <input
            type={showPass ? "text" : "password"}
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            style={{ ...styles.input, ...styles.inputYellow, paddingRight: 58 }}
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

        {/* Terms */}
        <button
          type="button"
          onClick={() => {
            
          }}
          style={styles.link}
        >
          Terms and conditions
        </button>

        {/* Primary */}
        <button type="submit" style={styles.btnPrimary}>
          Sign Up
        </button>

        {/* Bottom */}
        <div style={styles.bottomText}>
          Already have an account?{" "}
          <button type="button" onClick={goToLogin} style={styles.linkBtn}>
            Log In
          </button>
        </div>
      </form>
    </div>
  );
}
