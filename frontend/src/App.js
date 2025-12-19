import { useState } from "react";
import Login from "./Login";
import Upload from "./Upload";
import Feed from "./Feed";
import "./App.css";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setIsLoggedIn(false);
  };

  return (
    <div className="App">
      <header style={{ background: "#282c34", color: "white", padding: "20px", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: "900px", margin: "0 auto" }}>
          <h1>💡 Idea App</h1>
          {isLoggedIn && (
            <button
              onClick={handleLogout}
              style={{
                padding: "8px 16px",
                background: "#ff6b6b",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer"
              }}
            >
              Logout
            </button>
          )}
        </div>
      </header>

      {!isLoggedIn ? (
        <Login onLoginSuccess={() => setIsLoggedIn(true)} />
      ) : (
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <Upload />
          <Feed />
        </div>
      )}
    </div>
  );
}

export default App;
