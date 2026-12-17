import { Link, useNavigate } from "react-router-dom";
import logo from "../../assets/GamePadLogo.png";
import "./Header.css";
import { useContext } from "react";
import { ThemeContext } from "../../context/ThemeContext";
// En-tête commun à l'application (logo, lien collection et zone connexion/utilisateur)
function Header(props) {
  const userToken = props.userToken;
  const username = props.username;
  const userAvatar = props.userAvatar;
  const handleToken = props.handleToken;
  const navigate = useNavigate();
  const { theme, toggleTheme } = useContext(ThemeContext);
  // Déconnecte l'utilisateur en effaçant le token puis ramène à l'accueil
  const handleLogout = () => {
    if (handleToken) {
      handleToken(null);
    }
    navigate("/");
  };

  // Nom affiché par défaut si aucun pseudo n'est disponible
  let displayUsername = "User";
  if (username) {
    displayUsername = username;
  }

  // Par défaut, on affiche le lien vers la page de connexion
  let authSection = (
    <Link to="/login" className="header-link">
      Login
    </Link>
  );

  // Si un token est présent, l'utilisateur est connecté : on affiche son avatar, son nom et le clic déconnecte
  if (userToken) {
    authSection = (
      <div className="header-user-info" onClick={handleLogout}>
        {userAvatar ? (
          <img
            src={userAvatar}
            alt={displayUsername}
            className="header-user-avatar"
          />
        ) : null}
        <span className="header-username">{displayUsername}</span>
      </div>
    );
  }

  return (
    <header>
      <div className="container">
        {/* Logo cliquable qui ramène sur la page d'accueil */}
        <Link to="/" className="header-logo">
          <img src={logo} alt="GamePad logo" className="header-logo-img" />
        </Link>

        {/* Navigation principale : thème,collection personnelle et bouton/profil de connexion */}
        <nav className="header-nav">
          <button type="button" onClick={toggleTheme} className="header-link">
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>

          <Link to="/collection" className="header-link">
            My Collection
          </Link>

          {authSection}
        </nav>
      </div>
    </header>
  );
}

export default Header;
