import { Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import LearningAnalyzer from "./pages/LearningAnalyzer";
import AIStudyAssistant from "./pages/AIStudyAssistant";

function App() {
  return (
    <Routes>

      {/* Home */}
      <Route
        path="/"
        element={<Home />}
      />

      {/* Authentication */}
      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/signup"
        element={<Signup />}
      />

      {/* Protected Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Protected Learning Analyzer */}
      <Route
        path="/learning-analyzer"
        element={
          <ProtectedRoute>
            <LearningAnalyzer />
          </ProtectedRoute>
        }
      />

      {/* Protected AI Study Assistant */}
      <Route
        path="/ai-study-assistant"
        element={
          <ProtectedRoute>
            <AIStudyAssistant />
          </ProtectedRoute>
        }
      />

    </Routes>
  );
}

export default App;