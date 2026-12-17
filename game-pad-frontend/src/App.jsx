import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useState, useContext } from "react";
import Header from "./components/Header/Header";
import Home from "./pages/Home/Home";
import GameDetail from "./pages/GameDetail/GameDetail";
import Collection from "./pages/Collection/Collection";
import SignUp from "./pages/Auth/SignUp";
import Login from "./pages/Auth/Login";
import "./App.css";
import { ThemeContext, ThemeProvider } from "./context/ThemeContext";

function AppContent() {
  const { theme } = useContext(ThemeContext);

  // Initialisation depuis le localStorage pour garder la connexion même après un rafraîchissement
  const [userToken, setUserToken] = useState(
    localStorage.getItem("gamepad_token") || null,
  );
  const [userId, setUserId] = useState(
    localStorage.getItem("gamepad_user_id") || null,
  );
  const [username, setUsername] = useState(
    localStorage.getItem("gamepad_username") || null,
  );
  const [userAvatar, setUserAvatar] = useState(
    localStorage.getItem("gamepad_user_avatar") || null,
  );

  // Met à jour (ou supprime en cas de déconnexion) le token et les infos utilisateur dans localStorage et dans le state
  const handleToken = (token, id, nextUsername, nextAvatar) => {
    if (token) {
      localStorage.setItem("gamepad_token", token);
    } else {
      localStorage.removeItem("gamepad_token");
    }

    if (id) {
      localStorage.setItem("gamepad_user_id", id);
    } else {
      localStorage.removeItem("gamepad_user_id");
    }

    if (nextUsername) {
      localStorage.setItem("gamepad_username", nextUsername);
    } else {
      localStorage.removeItem("gamepad_username");
    }

    if (nextAvatar) {
      localStorage.setItem("gamepad_user_avatar", nextAvatar);
    } else {
      localStorage.removeItem("gamepad_user_avatar");
    }

    setUserToken(token);

    if (id) {
      setUserId(id);
    } else {
      setUserId(null);
    }

    if (nextUsername) {
      setUsername(nextUsername);
    } else {
      setUsername(null);
    }

    if (nextAvatar) {
      setUserAvatar(nextAvatar);
    } else {
      setUserAvatar(null);
    }
  };

  return (
    <Router>
      {/* 1. Fond plein écran qui gère le thème dark / light */}
      <div className={`app-container ${theme}`}>
        {/* 2. Contenu centré à 984px comme sur la maquette */}
        <div className="container">
          <Header
            userToken={userToken}
            username={username}
            userAvatar={userAvatar}
            handleToken={handleToken}
          />

          <Routes>
            <Route path="/" element={<Home userToken={userToken} />} />
            <Route
              path="/game/:id"
              element={<GameDetail userToken={userToken} userId={userId} />}
            />
            <Route
              path="/collection"
              element={<Collection userToken={userToken} />}
            />
            <Route
              path="/signup"
              element={<SignUp handleToken={handleToken} />}
            />
            <Route
              path="/login"
              element={<Login handleToken={handleToken} />}
            />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

// Composant racine : fournit le contexte de thème et gère l'application
function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
