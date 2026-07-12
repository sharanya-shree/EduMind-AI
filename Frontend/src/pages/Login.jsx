import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Brain, Mail, Lock, Eye, EyeOff } from "lucide-react";
import "./Login.css";
import GoogleLogo from "../assets/google.svg";
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { auth, googleProvider, db } from "../firebase/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please enter your email and password.");
      return;
    }
    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/dashboard");
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };
  const handleGoogleLogin = async () => {
    try {
      setLoading(true);

      const result = await signInWithPopup(auth, googleProvider);

      const user = result.user;

      const userRef = doc(db, "users", user.uid);

      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          createdAt: serverTimestamp(),
        });
      }

      navigate("/dashboard");
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Background Glow */}

      <div className="login-glow"></div>

      {/* Header */}

      <div className="login-header">
        <button className="back-btn" onClick={() => navigate("/")}>
          <ArrowLeft size={18} />
          Back to Home
        </button>
      </div>

      {/* Login Card */}

      <div className="login-card">
        <div className="login-icon">
          <Brain size={55} />
        </div>

        <h1>EduMind AI</h1>

        <p className="subtitle">
          Welcome back! Continue your AI-powered learning journey.
        </p>

        {/* Email */}

        <div className="input-group">
          <Mail size={20} />

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* Password */}

        <div className="input-group">
          <Lock size={20} />

          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {showPassword ? (
            <EyeOff
              className="eye-icon"
              onClick={() => setShowPassword(false)}
            />
          ) : (
            <Eye className="eye-icon" onClick={() => setShowPassword(true)} />
          )}
        </div>

        {/* Login */}

        <button className="login-btn" disabled={loading} onClick={handleLogin}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <div className="divider">
          <span>OR</span>
        </div>

        {/* Google */}

        <button className="google-btn" onClick={handleGoogleLogin}>
          <img src={GoogleLogo} alt="Google" className="google-icon" />
          Continue with Google
        </button>

        <p className="signup-text">
          Don't have an account?
          <span onClick={() => navigate("/signup")}>Sign Up</span>
        </p>
      </div>
    </div>
  );
}

export default Login;
