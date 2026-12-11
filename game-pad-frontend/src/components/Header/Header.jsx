import { Link, useNavigate } from "react-router-dom";
import logo from "../../assets/GamePadLogo.png";
import "./Header.css";

function Header(props) {
  const userToken = props.userToken;
  const handleToken = props.handleToken;
  const navigate = useNavigate();

  const handleLogout = () => {
    handleToken(null);
    navigate("/");
  };

  return (
    <header>
      <div className="container">
        <Link to="/" className="header-logo">
          <img src={logo} alt="GamePad logo" className="header-logo-img" />
        </Link>

        <nav className="header-nav">
          <Link to="/collection" className="header-link">
            My Collection
          </Link>

          {userToken ? (
            <button
              type="button"
              onClick={handleLogout}
              className="header-button"
            >
              Logout
            </button>
          ) : (
            <Link to="/login" className="header-link">
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
