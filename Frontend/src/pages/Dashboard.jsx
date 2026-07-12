import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Brain,
  Bot,
  BarChart3,
  LayoutDashboard,
  LogOut,
  Sparkles,
} from "lucide-react";
import { auth } from "../firebase/firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        navigate("/login");
      } else {
        setUser(currentUser);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const profileLetter =
    user?.displayName?.charAt(0).toUpperCase() ||
    user?.email?.charAt(0).toUpperCase() ||
    "U";

  return (
    <div className="dashboard">
      {/* Sidebar */}

      <aside className="sidebar">
        <div className="logo-section">
          <div className="logo-circle">
            <Brain size={34} />
          </div>

          <div>
            <h2>EduMind AI</h2>
            <p>Your Personal AI Workspace</p>
          </div>
        </div>

        <div className="menu">
          <div className="menu-item active">
            <LayoutDashboard size={20} />
            Dashboard
          </div>

          <div
            className="menu-item"
            onClick={() => navigate("/ai-study-assistant")}
          >
            <Brain size={20} />
            AI Study Assistant
          </div>

          <div
            className="menu-item"
            onClick={() => navigate("/learning-analyzer")}
          >
            <BarChart3 size={20} />
            Learning Analyzer
          </div>
        </div>

        <div className="motivation-card">
          <Sparkles size={22} />

          <h3>
            Learning today,
            <br />
            Leading tomorrow.
          </h3>
        </div>

        <div className="sidebar-space"></div>

        <div className="profile-card">
          <div className="avatar">{profileLetter}</div>

          <div>
            <h4>{user?.displayName || user?.email?.split("@")[0]}</h4>

            <p>{user?.email}</p>
          </div>
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      {/* Main Content */}

      <main className="dashboard-content">
        <div className="welcome-card">
          <div>
            <span className="welcome-tag">Welcome Back 👋</span>

            <h1>{user?.displayName || user?.email?.split("@")[0]}</h1>

            <p>Continue your AI-powered learning journey.</p>
          </div>

          <div className="brain-glow">
            <Brain size={80} />
          </div>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon assistant">
              <Bot size={42} />
            </div>

            <h2>AI Study Assistant</h2>

            <p>
              Upload your study materials and instantly generate AI-powered
              summaries, main concepts, learning roadmaps and interactive
              quizzes.
            </p>

            <button
              className="feature-btn"
              onClick={() => navigate("/ai-study-assistant")}
            >
              Open Assistant
            </button>
          </div>

          <div className="feature-card">
            <div className="feature-icon analyzer">
              <BarChart3 size={42} />
            </div>

            <h2>Learning Analyzer</h2>

            <p>
              Analyze learning engagement using BERT and Machine Learning to
              receive intelligent recommendations and performance insights.
            </p>

            <button
              className="feature-btn"
              onClick={() => navigate("/learning-analyzer")}
            >
              Open Analyzer
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
