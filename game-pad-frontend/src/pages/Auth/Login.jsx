import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import AuthInfoCard from "../../components/AuthInfoCard/AuthInfoCard";
import { ThemeContext } from "../../context/ThemeContext";
import "./Login.css";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
// Page de connexion utilisateur
function Login(props) {
  const handleToken = props.handleToken;
  const { theme } = useContext(ThemeContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMessage("Please fill in your email and password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email: cleanEmail,
        password: password,
      });

      if (response.data && response.data.token) {
        handleToken(
          response.data.token,
          response.data._id,
          response.data.username,
          response.data.avatar,
        );
        navigate("/");
      } else {
        setErrorMessage("Invalid response from server.");
      }
    } catch (error) {
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        setErrorMessage(error.response.data.message);
      } else {
        setErrorMessage("Invalid email or password.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={`container auth-main ${theme}`}>
      <section className="auth-layout">
        {/* Encart explicatif identique à celui de SignUp */}
        <AuthInfoCard />

        {/* Formulaire de connexion */}
        <div className="auth-card">
          <h1 className="auth-form-title">Login</h1>

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <input
                type="email"
                placeholder="Email..."
                className="auth-input"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <div className="auth-field">
              <input
                type="password"
                placeholder="Password..."
                className="auth-input"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            {errorMessage && <p className="auth-error">{errorMessage}</p>}

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Logging in..." : "Log in"}
            </button>
          </form>

          <Link to="/signup" className="auth-switch-link">
            <span className="auth-switch-text">
              Don't have an account? Sign up
            </span>
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Login;
