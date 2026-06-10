import "../styles/Footer.css";
import ABSALogo from "../assets/ABSALogo.svg";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-inner">
        {/* LEFT — brand */}
        <div className="footer-brand">
          <div className="footer-logo-row">
            <div className="footer-mark">
              <img src={ABSALogo} alt="ABSA" className="footer-logo" />
            </div>
            <div>
              <span className="footer-brand-name">ABSA NextGen</span>
              <span className="footer-brand-sub">Wealth Studio</span>
            </div>
          </div>
          <p className="footer-tagline">Your first five years, structured.</p>
        </div>

        {/* CENTRE — links */}
        <div className="footer-links-group">
          <div className="footer-col">
            <span className="footer-col-heading">Product</span>
            <span className="footer-link">Money SnapShot</span>
            <span className="footer-link">Strategy Tracks</span>
            <span className="footer-link">Simulation Studio</span>
          </div>
          <div className="footer-col">
            <span className="footer-col-heading">Resources</span>
            <span className="footer-link">Financial Glossary</span>
            <span className="footer-link">SARS Tax Tables</span>
            <span className="footer-link">TFSA Guide</span>
          </div>
          <div className="footer-col">
            <span className="footer-col-heading">Legal</span>
            <span className="footer-link">Privacy Policy</span>
            <span className="footer-link">Terms of Use</span>
            <span className="footer-link">POPIA Compliance</span>
          </div>
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div className="footer-bottom">
        <p className="footer-disclaimer">
          Wealth Studio is an educational tool and does not constitute financial
          advice. All projections are illustrative. Consult a registered
          financial advisor before making investment decisions.
        </p>
        <p className="footer-copy">
          © {year} ABSA NextGen · Johannesburg, South Africa · FSP Licensed
        </p>
      </div>
    </footer>
  );
}

export default Footer;
