import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import AuthInfoCard from "../../components/AuthInfoCard/AuthInfoCard";
import "../Auth/Login.css";

function Login(props) {
  const handleToken = props.handleToken;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    try {
      const response = await axios.post("http://localhost:3000/auth/login", {
        email: email,
        password: password,
      });

      if (response.data && response.data.token) {
        if (handleToken) {
          handleToken(response.data.token);
        }
        navigate("/");
      }
    } catch (error) {
      if (error.response) {
        setErrorMessage(error.response.data.message);
      } else {
        setErrorMessage("An error occurred while logging in.");
      }
    }
  };

  return (
    <main className="container auth-main">
      <section className="auth-layout">
        <AuthInfoCard />

        <form onSubmit={handleSubmit} className="auth-card auth-form">
          <h1 className="auth-form-title">Login</h1>

          <div className="auth-field">
            <input
              type="email"
              className="auth-input"
              placeholder="Email"
              aria-label="Email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
              }}
              required
            />
          </div>

          <div className="auth-field">
            <input
              type="password"
              className="auth-input"
              placeholder="Password"
              aria-label="Password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
              }}
              required
            />
          </div>

          {errorMessage && <p className="auth-error">{errorMessage}</p>}

          <button type="submit" className="auth-submit-btn">
            Login
          </button>

          <Link to="/signup" className="auth-switch-link">
            <span className="auth-switch-text">Don't have an account yet?</span>
          </Link>
        </form>
      </section>
    </main>
  );
}

export default Login;
