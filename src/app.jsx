import { useState } from "react";

// Screens used in the application flow
import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import DashboardScreen from "./screens/DashboardScreen";
import QuestionPage from "./screens/QuestionPage";
import FinalScreen from "./screens/FinalScreen";
import ResultsScreen from "./screens/ResultsScreen";

// Main application component
export default function App() {
  // Controls which screen is currently displayed
  const [screen, setScreen] = useState("login");

  // User-related state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [curso, setCurso] = useState("");
  const [genero, setGenero] = useState("");
  const [edad, setEdad] = useState("");

  // Current survey identifier
  const [surveyId, setSurveyId] = useState(null);

  // Login screen
  if (screen === "login") {
    return (
      <LoginScreen
        username={username}
        password={password}
        setUsername={setUsername}
        setPassword={setPassword}
        setCurso={setCurso}
        setGenero={setGenero}
        setEdad={setEdad}
        goToDashboard={() => setScreen("dashboard")}
        goToRegister={() => setScreen("register")}
      />
    );
  }

  // Registration screen
  if (screen === "register") {
    return (
      <RegisterScreen
        setUsername={setUsername}
        setPassword={setPassword}
        setCurso={setCurso}
        setGenero={setGenero}
        setEdad={setEdad}
        goToLogin={() => setScreen("login")}
        goToDashboard={() => setScreen("dashboard")}
      />
    );
  }

  // Dashboard screen (survey list and creation)
  if (screen === "dashboard") {
    return (
      <DashboardScreen
        username={username}
        password={password}
        curso={curso}
        genero={genero}
        edad={edad}
        surveyId={surveyId}
        setSurveyId={setSurveyId}
        goToLogin={() => setScreen("login")}
        goToSurvey={() => setScreen("page1")}
      />
    );
  }

  // Survey pages (page1 ... page7)
  if (screen.startsWith("page")) {
    const idx = parseInt(screen.replace("page", ""), 10);
    const next = idx < 7 ? `page${idx + 1}` : "final";

    // Back navigation logic:
    // - From page1 go back to dashboard
    // - From pageN go back to page(N-1)
    const prev = idx > 1 ? `page${idx - 1}` : "dashboard";

    return (
      <QuestionPage
        pageIndex={idx}
        surveyId={surveyId}
        username={username}
        goBack={() => setScreen(prev)}
        goNext={() => setScreen(next)}
      />
    );
  }

  // Final rating screen
  if (screen === "final") {
    return (
      <FinalScreen
        username={username}
        surveyId={surveyId}
        setSurveyId={setSurveyId}
        goBack={() => setScreen("page7")}
        finish={() => setScreen("dashboard")}
      />
    );
  }

  // Results screen (view stored answers)
  if (screen === "results") {
    return (
      <ResultsScreen
        surveyId={surveyId}
        goBack={() => setScreen("dashboard")}
      />
    );
  }

  // Fallback for unexpected screen values
  return <div>Unknown screen</div>;
}
