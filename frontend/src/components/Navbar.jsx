
import { Link, useLocation, useNavigate } from "react-router-dom";
import { post } from "../api.js";

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const onAuthPage = pathname === "/login" || pathname === "/signup";

  async function handleLogout() {
    try {
      await post("/user/logout");
    } catch {
      // Continue to login even if logout request fails
    }
    navigate("/login");
    sessionStorage.removeItem("splitmateUserEmail");
  }

  return (
    <nav className="navbar">
      <Link
        to={onAuthPage ? "/login" : "/groups"}
        className="brand"
      >
        <span className="logo-mark">S</span>
        <span className="brand-name">
          <span className="brand-split">Split</span>
          <span className="brand-mate">Mate</span>
        </span>
      </Link>

      <div className="nav-links">
        {pathname === "/login" && (
          <>
            <span className="nav-text">New here?</span>
            <Link to="/signup" className="btn btn-outline">
              Sign up
            </Link>
          </>
        )}

        {pathname === "/signup" && (
          <>
            <span className="nav-text">Already have an account?</span>
            <Link to="/login" className="btn btn-outline">
              Log in
            </Link>
          </>
        )}

        {!onAuthPage && (
          <>
            <Link to="/groups" className="nav-link">
              My groups
            </Link>
            <button className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
