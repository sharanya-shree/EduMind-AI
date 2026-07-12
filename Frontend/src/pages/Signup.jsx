import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import {
  auth,
  googleProvider,
  db,
} from "../firebase/firebase";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import {
  ArrowLeft,
  Brain,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

import "./Signup.css";

import GoogleLogo from "../assets/google.svg";

import {
  createUserWithEmailAndPassword,
} from "firebase/auth";

function Signup() {

  const navigate = useNavigate();

  // -----------------------------
  // States
  // -----------------------------

  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  // -----------------------------
  // Signup Function
  // -----------------------------

  const handleSignup = async () => {

    if (!name || !email || !password || !confirmPassword) {
      alert("Please fill all the fields.");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      alert("Password should contain at least 6 characters.");
      return;
    }

    try {

      setLoading(true);

      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      // Save additional user details
      await setDoc(
        doc(db, "users", userCredential.user.uid),
        {
          uid: userCredential.user.uid,
          name: name,
          email: email,
          createdAt: serverTimestamp(),
        }
      );

      alert("Account created successfully!");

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

    const result = await signInWithPopup(
      auth,
      googleProvider
    );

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

      {/* Background */}

      <div className="login-glow"></div>

      {/* Header */}

      <div className="login-header">

        <button
          className="back-btn"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

      </div>

      {/* Signup Card */}

      <div className="login-card">

        <div className="login-icon">

          <Brain size={55} />

        </div>

        <h1>Create Account</h1>

        <p className="subtitle">
          Join EduMind AI and start your AI-powered learning journey.
        </p>

        {/* Name */}

        <div className="input-group">

          <User size={20} />

          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

        </div>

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
            <Eye
              className="eye-icon"
              onClick={() => setShowPassword(true)}
            />
          )}

        </div>

        {/* Confirm Password */}

        <div className="input-group">

          <Lock size={20} />

          <input
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(e.target.value)
            }
          />

          {showConfirmPassword ? (
            <EyeOff
              className="eye-icon"
              onClick={() =>
                setShowConfirmPassword(false)
              }
            />
          ) : (
            <Eye
              className="eye-icon"
              onClick={() =>
                setShowConfirmPassword(true)
              }
            />
          )}

        </div>

        {/* Signup Button */}

        <button
          className="login-btn"
          disabled={loading}
          onClick={handleSignup}
        >
          {loading ? "Creating Account..." : "Create Account"}
        </button>

        <div className="divider">
          <span>OR</span>
        </div>

        {/* Google */}

        <button 
            className="google-btn"
            onClick={handleGoogleLogin}
        >

          <img
            src={GoogleLogo}
            alt="Google"
            className="google-icon"
          />

          Continue with Google

        </button>

        {/* Login */}

        <p className="signup-text">

          Already have an account?

          <span
            onClick={() => navigate("/login")}
          >
            Login
          </span>

        </p>

      </div>

    </div>

  );

}

export default Signup;