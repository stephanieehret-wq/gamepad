import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import AuthInfoCard from "../../components/AuthInfoCard/AuthInfoCard";
import { ThemeContext } from "../../context/ThemeContext";
import "./Login.css";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
// Page d'inscription utilisateur (avec envoi éventuel d'un fichier avatar via FormData)
function SignUp(props) {
  const handleToken = props.handleToken;
  const { theme } = useContext(ThemeContext);
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Vérifie les mots de passe, envoie les données en FormData au backend puis connecte l'utilisateur
  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    // Vérification simple : les deux mots de passe doivent être identiques
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      // On utilise FormData car l'avatar est un fichier image (multipart/form-data)
      const formData = new FormData();
      formData.append("username", username.trim());
      formData.append("email", email.trim());
      formData.append("password", password);

      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const response = await axios.post(`${API_URL}/auth/signup`, formData);

      if (response.data && response.data.token) {
        // On récupère l'id utilisateur selon la structure renvoyée par l'API
        let userId = null;
        if (response.data._id) {
          userId = response.data._id;
        } else if (response.data.id) {
          userId = response.data.id;
        } else if (response.data.user && response.data.user._id) {
          userId = response.data.user._id;
        }

        // On récupère le pseudo renvoyé par le serveur, ou à défaut celui saisi dans le formulaire
        let resolvedUsername = username.trim();
        if (response.data.username) {
          resolvedUsername = response.data.username;
        } else if (response.data.user && response.data.user.username) {
          resolvedUsername = response.data.user.username;
        }

        // On récupère l'avatar renvoyé par le serveur s'il existe
        let resolvedAvatar = "";
        if (response.data.avatar) {
          resolvedAvatar = response.data.avatar;
        } else if (response.data.user && response.data.user.avatar) {
          resolvedAvatar = response.data.user.avatar;
        }

        // Enregistre le token et les infos utilisateur puis redirige vers l'accueil
        if (handleToken) {
          handleToken(
            response.data.token,
            userId,
            resolvedUsername,
            resolvedAvatar,
          );
        }
        navigate("/");
      } else {
        setErrorMessage("Invalid response from server.");
      }
    } catch (error) {
      // Affiche l'erreur renvoyée par le backend ou un message par défaut
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        setErrorMessage(error.response.data.message);
      } else {
        setErrorMessage("An error occurred while creating the account.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={`container auth-main ${theme}`}>
      <section className="auth-layout">
        {/* Encart explicatif à gauche */}
        <AuthInfoCard />

        {/* Formulaire d'inscription à droite */}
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

          {/* Champ fichier optionnel pour choisir une image d'avatar */}
          <div className="auth-field">
            <label htmlFor="signup-avatar" className="auth-label">
              Avatar (optional)
            </label>
            <input
              id="signup-avatar"
              type="file"
              accept="image/*"
              className="auth-input"
              onChange={(event) => {
                if (event.target.files && event.target.files[0]) {
                  setAvatarFile(event.target.files[0]);
                } else {
                  setAvatarFile(null);
                }
              }}
            />
          </div>

          {/* Champs mot de passe et confirmation côte à côte */}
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

          {/* Message d'erreur si les mots de passe diffèrent ou si l'inscription échoue */}
          {errorMessage && <p className="auth-error">{errorMessage}</p>}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing up..." : "Sign up"}
          </button>

          {/* Lien vers la page de connexion */}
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
