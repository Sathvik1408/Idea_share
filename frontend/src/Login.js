import axios from "axios";
import { useState } from "react";

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isRegister, setIsRegister] = useState(false);

  const handleSubmit = async () => {
    if (!username || !password) {
      setError("Please fill all fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const endpoint = isRegister ? "register" : "login";
      const res = await axios.post(`http://localhost:8000/${endpoint}`, {
        username,
        password
      });

      if (isRegister) {
        alert("Registration successful! Please login.");
        setIsRegister(false);
        setUsername("");
        setPassword("");
      } else {
        localStorage.setItem("token", res.data.access_token);
        localStorage.setItem("username", res.data.user_id);
        onLoginSuccess();
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      padding: "30px",
      maxWidth: "400px",
      margin: "50px auto",
      border: "1px solid #ddd",
      borderRadius: "8px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
    }}>
      <h2 style={{ textAlign: "center" }}>{isRegister ? "Register" : "Login"}</h2>
      
      {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}
      
      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={e => setUsername(e.target.value)}
        style={{
          width: "100%",
          padding: "10px",
          marginBottom: "10px",
          border: "1px solid #ddd",
          borderRadius: "4px",
          boxSizing: "border-box"
        }}
      />
      
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        onKeyPress={e => e.key === "Enter" && handleSubmit()}
        style={{
          width: "100%",
          padding: "10px",
          marginBottom: "10px",
          border: "1px solid #ddd",
          borderRadius: "4px",
          boxSizing: "border-box"
        }}
      />
      
      <button
        onClick={handleSubmit}
        disabled={loading}
        style={{
          width: "100%",
          padding: "10px",
          background: "#282c34",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: loading ? "not-allowed" : "pointer",
          marginBottom: "10px"
        }}
      >
        {loading ? "Processing..." : isRegister ? "Register" : "Login"}
      </button>
      
      <p style={{ textAlign: "center", cursor: "pointer", color: "#0066cc" }}>
        <span onClick={() => { setIsRegister(!isRegister); setError(""); }}>
          {isRegister ? "Already have an account? Login" : "Don't have an account? Register"}
        </span>
      </p>
    </div>
  );
}
