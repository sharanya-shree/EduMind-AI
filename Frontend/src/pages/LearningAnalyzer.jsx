import { useState } from "react";
import "./LearningAnalyzer.css";

import {
  GraduationCap,
  ArrowLeft,
  MessageSquareText,
  Activity,
  Smile,
  Star,
  Target,
  ShieldCheck,
  Brain,
  Users,
  Focus,
  Heart,
  CheckCircle2,
  Clock3,
  Sparkles,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

function LearningAnalyzer() {
  const navigate = useNavigate();

  // ===========================
  // STATES
  // ===========================

  const [text, setText] = useState("");

  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(false);

  // ===========================
  // API CALL
  // ===========================

  const analyzeText = async () => {
    if (!text.trim()) {
      alert("Please enter a student response.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          text: text,
        }),
      });

      const data = await response.json();

      setResult(data);
    } catch (error) {
      console.error(error);
      alert("Something went wrong.");
    }

    setLoading(false);
  };

  return (
    <div className="learning-page">
      {/* ===========================
            BACKGROUND GLOW
      =========================== */}

      <div className="background-glow"></div>

      {/* ===========================
            HEADER
      =========================== */}

      <div className="page-header">
        <div className="title-section">
          <GraduationCap size={50} />

          <div>
            <h1>Learning Analyzer</h1>

            <p>
              Analyze student engagement using Artificial Intelligence.
            </p>
          </div>
        </div>

        <button
          className="back-btn"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} />
          Dashboard
        </button>
      </div>

      {/* ===========================
            TOP GRID
      =========================== */}

      <div className="top-grid">
        {/* ===========================
              STUDENT RESPONSE
        =========================== */}

        <div className="glass-card">
          <div className="card-title">
            <MessageSquareText />

            <div>
              <h3>Student Response</h3>

              <p>
                Enter the student's response for analysis.
              </p>
            </div>
          </div>

          <textarea
            placeholder="Type or paste the student's response here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={1000}
          />

          <div className="counter">
            {text.length}/1000
          </div>

          <button
            className="analyze-btn"
            onClick={analyzeText}
          >
            <Sparkles size={18} />

            {loading ? "Analyzing..." : "Analyze Response"}
          </button>
        </div>

        {/* ===========================
              OVERVIEW
        =========================== */}

        <div className="glass-card">
          <div className="card-title">
            <Activity />

            <h3>Analysis Overview</h3>
          </div>

          <div className="overview-grid">
            {/* Metric */}

            <div className="metric-card">
              <Smile className="green" />

              <div>
                <span>Sentiment</span>

                <h2>
                  {result ? result.sentiment : "--"}
                </h2>
              </div>
            </div>

            {/* Metric */}

            <div className="metric-card">
              <Star className="yellow" />

              <div>
                <span>Learning Status</span>

                <h2>
                  {result
                    ? result.learning_status
                    : "--"}
                </h2>
              </div>
            </div>

            {/* Metric */}

            <div className="metric-card">
              <Target className="purple" />

              <div>
                <span>Learning Score</span>

                <h2>
                  {result
                    ? `${result.learning_score}/100`
                    : "--"}
                </h2>
              </div>
            </div>

            {/* Metric */}

            <div className="metric-card">
              <ShieldCheck className="blue" />

              <div>
                <span>Confidence</span>

                <h2>
                  {result
                    ? `${Math.min(
                        98,
                        result.learning_score + 4
                      )}%`
                    : "--"}
                </h2>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===========================
            DETAILED ANALYSIS
      =========================== */}

      <div className="glass-card details-section">
        <div className="card-title">
          <Brain />

          <h3>Detailed Analysis</h3>
        </div>

        <div className="details-grid">
          {/* ===========================
                SENTIMENT CARD
          =========================== */}

          <div className="detail-card">
            <h4>Sentiment Analysis</h4>

            <div className="emoji">
              {result
                ? result.sentiment === "Positive"
                  ? "😊"
                  : result.sentiment === "Neutral"
                  ? "😐"
                  : "😔"
                : "🙂"}
            </div>

            <h2>
              {result
                ? result.sentiment
                : "Waiting..."}
            </h2>

            <p>
              AI evaluates the student's learning
              behaviour and emotional engagement.
            </p>
          </div>

          {/* ===========================
                ENGAGEMENT
          =========================== */}

          <div className="detail-card">
            <h4>Engagement Indicators</h4>

            <div className="progress-item">
              <Brain />

              <span>Understanding</span>

              <progress
                value={
                  result
                    ? result.learning_score
                    : 0
                }
                max="100"
              ></progress>
            </div>

            <div className="progress-item">
              <Users />

              <span>Participation</span>

              <progress
                value={
                  result
                    ? result.learning_score - 5
                    : 0
                }
                max="100"
              ></progress>
            </div>

            <div className="progress-item">
              <Focus />

              <span>Focus</span>

              <progress
                value={
                  result
                    ? result.learning_score - 3
                    : 0
                }
                max="100"
              ></progress>
            </div>

            <div className="progress-item">
              <Heart />

              <span>Interest</span>

              <progress
                value={
                  result
                    ? result.learning_score - 8
                    : 0
                }
                max="100"
              ></progress>
            </div>
          </div>

          {/* ===========================
                RECOMMENDATIONS
          =========================== */}

          <div className="detail-card">
            <h4>Recommendations</h4>

            {result ? (
              result.recommendation.map(
                (item, index) => (
                  <div
                    className="recommendation"
                    key={index}
                  >
                    <CheckCircle2
                      size={18}
                    />

                    <span>{item}</span>
                  </div>
                )
              )
            ) : (
              <p>
                Analyze a response to receive
                recommendations.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ===========================
            RECENT ANALYSIS
      =========================== */}

      <div className="glass-card">
        <div className="card-title">
          <Clock3 />

          <h3>Recent Analysis</h3>
        </div>

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Response Preview</th>
              <th>Sentiment</th>
              <th>Score</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>1</td>

              <td>
                {text
                  ? text.substring(0, 40) + "..."
                  : "--"}
              </td>

              <td>
                {result
                  ? result.sentiment
                  : "--"}
              </td>

              <td>
                {result
                  ? `${result.learning_score}/100`
                  : "--"}
              </td>

              <td>
                {result
                  ? result.learning_status
                  : "--"}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default LearningAnalyzer;