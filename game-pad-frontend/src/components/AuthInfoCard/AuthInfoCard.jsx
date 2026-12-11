import { IoPerson } from "react-icons/io5";
import { MdCollections, MdOutlineRateReview } from "react-icons/md";
import "../../pages/Auth/Login.css";

function AuthInfoCard() {
  return (
    <aside className="auth-card auth-info">
      <h2 className="auth-info-title">How it works ?</h2>

      <div className="auth-info-row">
        <span className="auth-info-icon" aria-hidden="true">
          <IoPerson />
        </span>
        <p className="auth-info-text">
          Log in to your free account to be able to get all features of Gamepad
        </p>
      </div>

      <div className="auth-info-row">
        <span className="auth-info-icon" aria-hidden="true">
          <MdCollections />
        </span>
        <p className="auth-info-text">Add a game to your collection</p>
      </div>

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
