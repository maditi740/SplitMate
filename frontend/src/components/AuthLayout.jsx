import Icon from "./Icon.jsx";

// Shared layout for login and signup: pitch on the left, form on the right
export default function AuthLayout({ children }) {
  return (
    <div className="auth-page">
      <section className="hero fade-in">
        <span className="pill"><i className="dot" /> Split smart. Stay friends.</span>

        <h1>
          Share expenses, <span className="gradient-text">not stress.</span>
        </h1>
        <p>Track trips, flats and dinners with your people, and always know who owes whom.</p>

        <div className="feature-list">
          <div className="feature">
            <div className="ficon f1"><Icon name="zap" size={20} /></div>
            <div>
              <b>Add expenses in seconds</b>
              <small>Pick who shares each bill.</small>
            </div>
          </div>
          <div className="feature">
            <div className="ficon f2"><Icon name="percent" size={20} /></div>
            <div>
              <b>Fair splits</b>
              <small>Down to the last paisa.</small>
            </div>
          </div>
          <div className="feature">
            <div className="ficon f3"><Icon name="users" size={20} /></div>
            <div>
              <b>Know who owes whom</b>
              <small>Clear balances and easy settle up.</small>
            </div>
          </div>
        </div>
      </section>

      <section className="auth-side fade-in">{children}</section>
    </div>
  );
}