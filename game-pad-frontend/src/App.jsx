import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useState } from "react";
import Header from "./components/Header/Header";
import Home from "./pages/Home/Home";
import GameDetail from "./pages/GameDetail/GameDetail";
import Collection from "./pages/Collection/Collection";
import SignUp from "./pages/Auth/SignUp";
import Login from "./pages/Auth/Login";
import "./App.css";
function App() {
  const [userToken, setUserToken] = useState(
    localStorage.getItem("gamepad_token") || null,
  );

  const handleToken = (token) => {
    if (token) {
      localStorage.setItem("gamepad_token", token);
    } else {
      localStorage.removeItem("gamepad_token");
    }
    setUserToken(token);
  };

  return (
    <Router>
      <div className="container">
        <Header userToken={userToken} handleToken={handleToken} />
        <Routes>
          <Route path="/" element={<Home userToken={userToken} />} />
          <Route
            path="/game/:id"
            element={<GameDetail userToken={userToken} />}
          />
          <Route
            path="/collection"
            element={<Collection userToken={userToken} />}
          />
          <Route
            path="/signup"
            element={<SignUp handleToken={handleToken} />}
          />
          <Route path="/login" element={<Login handleToken={handleToken} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
