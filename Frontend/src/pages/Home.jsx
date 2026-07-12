import "./Home.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { auth } from "../firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";

import { Brain, Bot, BarChart3, ArrowRight, Sparkles } from "lucide-react";

function Home() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="home">
      {/* Top Navigation */}

      <div className="top-nav">
        {user ? (
          <button
            className="home-dashboard-btn"
            onClick={() => navigate("/dashboard")}
          >
            Dashboard
          </button>
        ) : (
          <div className="auth-buttons">
            <button className="home-login-btn" onClick={() => navigate("/login")}>
              Login
            </button>

            <button className="home-signup-btn" onClick={() => navigate("/signup")}>
              Sign Up
            </button>
          </div>
        )}
      </div>

      {/* Background */}

      <div className="background">
        <div className="glow"></div>

        <div className="ring ring1"></div>
        <div className="ring ring2"></div>
        <div className="ring ring3"></div>

        <span className="star s1"></span>
        <span className="star s2"></span>
        <span className="star s3"></span>
        <span className="star s4"></span>
        <span className="star s5"></span>
        <span className="star s6"></span>
        <span className="star s7"></span>
        <span className="star s8"></span>
      </div>

      {/* Hero */}

      <section className="hero">
        <div className="brain">
          <Brain size={72} strokeWidth={2.3} />
        </div>

        <h1>EduMind AI</h1>

        <h2>Learn Smarter with Artificial Intelligence</h2>

        <p>
          Analyze learning behaviour, upload study materials, generate
          summaries, learning roadmaps and interactive quizzes — all in one
          intelligent platform.
        </p>
      </section>

      {/* Cards */}

      <section className="cards">
        <div className="card">
          <div className="card-top">
            <div className="icon-box">
              <Bot size={40} />
            </div>
          </div>

          <h3>AI Study Assistant</h3>

          <p>
            Upload PDF notes and instantly generate summaries, concepts,
            learning roadmaps and interactive quizzes.
          </p>

          <button
            onClick={() =>
              user ? navigate("/ai-study-assistant") : navigate("/login")
            }
          >
            Get Started
            <ArrowRight size={22} />
          </button>
        </div>
        <div className="card">
          <div className="card-top">
            <div className="icon-box">
              <BarChart3 size={40} />
            </div>
          </div>

          <h3>Learning Analyzer</h3>

          <p>
            Analyze student engagement using BERT, Machine Learning and
            intelligent recommendations.
          </p>

          <button
            onClick={() =>
              user ? navigate("/learning-analyzer") : navigate("/login")
            }
          >
            Get Started
            <ArrowRight size={22} />
          </button>
        </div>
      </section>

      {/* Footer */}

      <footer>
        <div className="footer-title">
          <Sparkles size={18} />

          <span>Built using</span>
        </div>

        <div className="tech">
          <span>React</span>

          <span>Flask</span>

          <span>BERT</span>

          <span>Gemini</span>

          <span>Hugging Face</span>
        </div>
      </footer>
    </div>
  );
}

export default Home;
