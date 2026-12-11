import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import AuthInfoCard from "../../components/AuthInfoCard/AuthInfoCard";
import "../Auth/Login.css";

function SignUp(props) {
  const handleToken = props.handleToken;

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:3000/auth/signup", {
        username: username,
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
        setErrorMessage("An error occurred while creating the account.");
      }
    }
  };

  return (
    <main className="container auth-main">
      <section className="auth-layout">
        <AuthInfoCard />

        <form onSubmit={handleSubmit} className="auth-card auth-form">
          <h1 className="auth-form-title">Sign up</h1>

          <div className="auth-field">
            <label htmlFor="signup-username" className="auth-label">
              Username
            </label>
            <input
              id="signup-username"
              type="text"
              className="auth-input"
              placeholder="Username"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
              }}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="signup-email" className="auth-label">
              Email
            </label>
            <input
              id="signup-email"
              type="email"
              className="auth-input"
              placeholder="Email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
              }}
              required
            />
          </div>

          <div className="auth-row-two">
            <div className="auth-half-input">
              <label htmlFor="signup-password" className="auth-label">
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                className="auth-input"
                placeholder="Password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
                required
              />
            </div>

            <div className="auth-half-input">
              <label htmlFor="signup-confirm-password" className="auth-label">
                Confirm Password
              </label>
              <input
                id="signup-confirm-password"
                type="password"
                className="auth-input"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                }}
                required
              />
            </div>
          </div>

          {errorMessage && <p className="auth-error">{errorMessage}</p>}

          <button type="submit" className="auth-submit-btn">
            Sign up
          </button>

          <Link to="/login" className="auth-switch-link">
            <span className="auth-switch-text">
              Already have an account? Log in
            </span>
          </Link>
        </form>
      </section>
    </main>
  );
}

export default SignUp;
