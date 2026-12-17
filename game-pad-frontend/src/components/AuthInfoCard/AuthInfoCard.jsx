import { IoPerson } from "react-icons/io5";
import { MdCollections, MdOutlineRateReview } from "react-icons/md";
import "../../pages/Auth/Login.css";

// Encart d'information qui explique les fonctionnalités accessibles une fois connecté
function AuthInfoCard() {
  return (
    <aside className="auth-card auth-info">
      <h2 className="auth-info-title">How it works ?</h2>

      {/* Première ligne : connexion au compte */}
      <div className="auth-info-row">
        <span className="auth-info-icon" aria-hidden="true">
          <IoPerson />
        </span>
        <p className="auth-info-text">
          Log in to your free account to be able to get all features of Gamepad
        </p>
      </div>

      {/* Deuxième ligne : ajout d'un jeu à la collection */}
      <div className="auth-info-row">
        <span className="auth-info-icon" aria-hidden="true">
          <MdCollections />
        </span>
        <p className="auth-info-text">Add a game to your collection</p>
      </div>

      {/* Troisième ligne : publication d'un avis sur un jeu */}
      <div className="auth-info-row">
        <span className="auth-info-icon" aria-hidden="true">
          <MdOutlineRateReview />
        </span>
        <p className="auth-info-text">Leave a review for a game</p>
      </div>
    </aside>
  );
}

export default AuthInfoCard;
