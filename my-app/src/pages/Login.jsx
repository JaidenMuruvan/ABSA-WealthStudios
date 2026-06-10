import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { FaEye, FaEyeSlash, FaCheck, FaTimes } from "react-icons/fa";
import "../styles/global.css";
import "./Login.css";

function Login() {
  const { setCurrentUser } = useUser();
  const [isActive, setIsActive] = useState(false);
  const navigate = useNavigate();

  const [signUpData, setSignUpData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  const [signInData, setSignInData] = useState({
    email: "",
    password: "",
  });

  const [signUpError, setSignUpError] = useState("");
  const [signInError, setSignInError] = useState("");
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [signUpShake, setSignUpShake] = useState(false);
  const [signInShake, setSignInShake] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  // Password validation for 8+ characters and 1 special character
  const passwordRules = [
    {
      label: "At least 8 characters",
      test: (pw) => pw.length >= 8,
    },
    {
      label: "At least 1 special character (!@#$%^&*)",
      test: (pw) => /[!@#$%^&*]/.test(pw),
    },
  ];

  const isValidPassword = (password) => {
    return passwordRules.every((rule) => rule.test(password));
  };

  // Clear both errors when switching panels
  const switchToSignIn = () => {
    setIsActive(false);
    setSignUpError("");
    setSignInError("");
  };

  const switchToSignUp = () => {
    setIsActive(true);
    setSignUpError("");
    setSignInError("");
  };

  // Triggers shake animation on the form, then resets so it can fire again
  const triggerShake = (setter) => {
    setter(true);
    setTimeout(() => setter(false), 600);
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    setSignUpError("");

    if (!isValidPassword(signUpData.password)) {
      setSignUpError(
        "Password must be at least 8 characters and include 1 special character (!@#$%^&*).",
      );
      triggerShake(setSignUpShake);
      return;
    }

    if (signUpData.password !== signUpData.confirmPassword) {
      setSignUpError("Passwords do not match.");
      triggerShake(setSignUpShake);

      return;
    }

    if (!signUpData.terms) {
      setSignUpError("You must accept the Terms & Policy.");
      triggerShake(setSignUpShake);

      return;
    }

    // Get existing users or create empty array
    const existingUsers = JSON.parse(localStorage.getItem("users")) || [];

    // Check if email already exists
    const userExists = existingUsers.find(
      (user) => user.email === signUpData.email,
    );

    if (userExists) {
      setSignUpError("An account with this email already exists.");
      triggerShake(setSignUpShake);
      return;
    }

    // Add new user
    const newUser = {
      id: Date.now().toString(),
      firstName: signUpData.firstName,
      lastName: signUpData.lastName,
      email: signUpData.email,
      password: signUpData.password,

      finance: {
        monthlyIncome: null,
        taxRate: 18,
        expenses: {},
        savings: {},
        goals: {},
      },

      strategyTracks: {},
    };

    existingUsers.push(newUser);

    // Save back to localStorage
    localStorage.setItem("users", JSON.stringify(existingUsers));

    localStorage.setItem("currentUser", newUser.id);
    setCurrentUser(newUser);
    navigate("/dashboard");
  };

  // Handles the sign in
  const handleSignIn = (e) => {
    e.preventDefault();
    setSignInError("");

    const existingUsers = JSON.parse(localStorage.getItem("users")) || [];

    const foundUser = existingUsers.find(
      (user) => user.email === signInData.email,
    );

    if (!foundUser) {
      setSignInError("No account found with this email. Please sign up first.");
      triggerShake(setSignInShake);
      return;
    }

    if (foundUser.password === signInData.password) {
      localStorage.setItem("currentUser", foundUser.id);
      setCurrentUser(foundUser);
      navigate("/dashboard");
    } else {
      setSignInError("Incorrect password. Please try again.");
      triggerShake(setSignInShake);
    }
  };

  const isSignUpDisabled =
    !signUpData.firstName || !signUpData.lastName || !signUpData.email;
  // !isValidPassword(signUpData.password) ||
  // signUpData.password !== signUpData.confirmPassword ||
  // !signUpData.terms;

  return (
    <div className="login-wrapper">
      <div className={`auth-container ${isActive ? "right-panel-active" : ""}`}>
        {/* {SIGN UP} */}
        <div className="form-container sign-up-container">
          <form onSubmit={handleSignUp} className={signUpShake ? "shake" : ""}>
            <div className="brand-header">
              <span className="brand-tag">ABSA NextGen</span>
              <h1>Create Account</h1>
            </div>

            <input
              type="text"
              placeholder="First Name"
              value={signUpData.firstName}
              onChange={(e) =>
                setSignUpData({ ...signUpData, firstName: e.target.value })
              }
            />

            <input
              type="text"
              placeholder="Last Name"
              value={signUpData.lastName}
              onChange={(e) =>
                setSignUpData({ ...signUpData, lastName: e.target.value })
              }
            />

            <input
              type="email"
              placeholder="Email"
              value={signUpData.email}
              onChange={(e) =>
                setSignUpData({ ...signUpData, email: e.target.value })
              }
            />

            <div className="password-field">
              <input
                type={showSignUpPassword ? "text" : "password"}
                placeholder="Password"
                value={signUpData.password}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
                onChange={(e) =>
                  setSignUpData({ ...signUpData, password: e.target.value })
                }
              />
              <span
                className="toggle-password"
                onClick={() => setShowSignUpPassword(!showSignUpPassword)}
              >
                {showSignUpPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            {/* Real-time password rule checklist */}
            {(passwordFocused || signUpData.password.length > 0) && (
              <ul className="password-rules">
                {passwordRules.map((rule) => {
                  const passing = rule.test(signUpData.password);
                  return (
                    <li
                      key={rule.label}
                      className={passing ? "rule-pass" : "rule-fail"}
                    >
                      {passing ? <FaCheck /> : <FaTimes />}
                      <span>{rule.label}</span>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="password-field">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm Password"
                value={signUpData.confirmPassword}
                onChange={(e) =>
                  setSignUpData({
                    ...signUpData,
                    confirmPassword: e.target.value,
                  })
                }
              />
              <span
                className="toggle-password"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            {/* Inline password match hint */}
            {signUpData.confirmPassword.length > 0 && (
              <p
                className={`match-hint ${signUpData.password === signUpData.confirmPassword ? "match-ok" : "match-fail"}`}
              >
                {signUpData.password === signUpData.confirmPassword
                  ? " ✓ Passwords match"
                  : " ✗ Passwords do not match."}
              </p>
            )}

            <label className="terms-label">
              <span
                className={`custom-checkbox ${signUpData.terms ? "checked" : ""}`}
                onClick={() => {
                  if (!signUpData.terms) setShowPrivacyModal(true);
                  else setSignUpData({ ...signUpData, terms: false });
                }}
              >
                {signUpData.terms && <FaCheck className="check-icon" />}
              </span>
              <span className="terms-text">
                I agree to the{" "}
                <button
                  type="button"
                  className="terms-link"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowPrivacyModal(true);
                  }}
                >
                  Terms &amp; Policy
                </button>
              </span>
            </label>

            <button
              type="submit"
              className="submit-btn"
              disabled={isSignUpDisabled}
            >
              Sign Up
            </button>

            {signUpError && <p className="error">{signUpError}</p>}
          </form>
        </div>

        {/* {SIGN IN} */}
        <div className="form-container sign-in-container">
          <form onSubmit={handleSignIn} className={signInShake ? "shake" : ""}>
            <div className="brand-header">
              <span className="brand-tag">ABSA NextGen</span>
              <h1>Wealth Studio</h1>
              <p className="brand-sub">First Five Years</p>
            </div>

            <input
              type="email"
              placeholder="Email"
              value={signInData.email}
              onChange={(e) =>
                setSignInData({ ...signInData, email: e.target.value })
              }
            />

            <div className="password-field">
              <input
                type={showSignInPassword ? "text" : "password"}
                placeholder="Password"
                value={signInData.password}
                onChange={(e) =>
                  setSignInData({ ...signInData, password: e.target.value })
                }
              />
              <span
                className="toggle-password"
                onClick={() => setShowSignInPassword(!showSignInPassword)}
              >
                {showSignInPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            <button type="submit" className="submit-btn">
              Sign In
            </button>

            {signInError && <p className="error">{signInError}</p>}
          </form>
        </div>

        {/* {OVERLAY} */}
        <div className="overlay-container">
          <div className="overlay">
            <div className="overlay-panel overlay-left">
              <h1>Welcome Back!</h1>
              <p>
                Continue building your financial future with ABSA NextGen Wealth
                Studio.
              </p>
              <button type="button" className="ghost" onClick={switchToSignIn}>
                Sign In
              </button>
            </div>

            <div className="overlay-panel overlay-right">
              <h1>Hello, Friend!</h1>
              <p>
                Start your first five years with structure, clarity and
                confidence.
              </p>
              <button type="button" className="ghost" onClick={switchToSignUp}>
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* {PRIVACY MODAL} */}
      {showPrivacyModal && (
        <div className="privacy-overlay">
          <div className="privacy-modal">
            <div className="privacy-modal-header">
              <h2>Terms &amp; Privacy Policy</h2>
              <button
                className="privacy-close"
                onClick={() => setShowPrivacyModal(false)}
              >
                <FaTimes />
              </button>
            </div>

            <div className="privacy-modal-body">
              <h3>ABSA NEXTGEN WEALTH STUDIO PRIVACY POLICY</h3>
              <p>
                <em>Last updated May 20, 2026</em>
              </p>

              <p>
                This Privacy Notice for <strong>Wealth Studio</strong> describes
                how and why we miht access, collect, store, use, and/or share
                your personal information when you use our services, including
                when you visit our website at{" "}
                <a
                  href="https://www.absanextgen.com/wealth-studio"
                  target="_blank"
                  rel="noreferrer"
                >
                  www.absanextgen.com/wealth-studio
                </a>{" "}
                or use ABSA NextGen Wealth Studio — a digital companion webapp
                to help high-earning professionals in South Africa make better
                decisions with their finances.
              </p>

              <p>
                <strong>Questions or concerns?</strong> Contact us at{" "}
                <a href="mailto:jaidenjmuruvan@gmail.com">
                  jaidenjmuruvan@gmail.com
                </a>
                .
              </p>

              <h4>1. WHAT INFORMATION DO WE COLLECT?</h4>
              <p>
                We collect personal information you voluntarily provide when you
                register, including names, email addresses, passwords, and
                financial data entered into the app. All personal information
                you provide must be true, complete, and accurate.
              </p>

              <h4>2. HOW DO WE PROCESS YOUR INFORMATION?</h4>
              <p>
                We process your information to provide and administer our
                Services, facilitate account creation and authentication, and
                send administrative information. We process your information
                only when we have a valid legal reason to do so.
              </p>

              <h4>3. WHEN AND WITH WHOM DO WE SHARE YOUR INFORMATION?</h4>
              <p>
                We may share information during business transfers (mergers,
                acquisitions) or with affiliates who are required to honour this
                Privacy Notice. We do not collect information from third
                parties.
              </p>

              <h4>4. HOW LONG DO WE KEEP YOUR INFORMATION?</h4>
              <p>
                We keep your personal information for as long as your account
                exists with us. When we have no ongoing legitimate business
                need, we will delete or anonymise your data.
              </p>

              <h4>5. HOW DO WE KEEP YOUR INFORMATION SAFE?</h4>
              <p>
                We have implemented appropriate technical and organisational
                security measures. However, no electronic transmission over the
                internet can be guaranteed 100% secure. You access the Services
                at your own risk.
              </p>

              <h4>6. DO WE COLLECT INFORMATION FROM MINORS?</h4>
              <p>
                We do not knowingly collect data from or market to children
                under 18 years of age. If you believe we have collected data
                from a minor, contact us at{" "}
                <a href="mailto:jaidenjmuruvan@gmail.com">
                  jaidenjmuruvan@gmail.com
                </a>
                .
              </p>

              <h4>7. YOUR PRIVACY RIGHTS</h4>
              <p>
                You may review, change, or terminate your account at any time.
                You have the right to withdraw consent, access your data, and
                request correction or deletion. To exercise your rights, contact
                us or submit a{" "}
                <a
                  href="https://app.termly.io/dsar/f6721c2a-0040-4636-b9ea-bd667a8089f4"
                  target="_blank"
                  rel="noreferrer"
                >
                  data subject access request
                </a>
                .
              </p>

              <h4>8. REPUBLIC OF SOUTH AFRICA</h4>
              <p>
                You may contact the{" "}
                <a
                  href="https://inforegulator.org.za/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Information Regulator (South Africa)
                </a>{" "}
                for general enquiries:{" "}
                <a href="mailto:enquiries@inforegulator.org.za">
                  enquiries@inforegulator.org.za
                </a>
                . POPIA/PAIA complaints:{" "}
                <a href="mailto:POPIAComplaints@inforegulator.org.za">
                  POPIAComplaints@inforegulator.org.za
                </a>
                .
              </p>

              <h4>9. DO WE MAKE UPDATES TO THIS NOTICE?</h4>
              <p>
                We may update this Privacy Notice from time to time. We
                encourage you to review it frequently to be informed of how we
                are protecting your information.
              </p>

              <h4>10. CONTACT US</h4>
              <p>
                Wealth Studios
                <br />
                1 Jan Smuts Avenue, Braamfontein
                <br />
                Johannesburg, Gauteng 2050, South Africa
                <br />
                Email:{" "}
                <a href="mailto:jaidenjmuruvan@gmail.com">
                  jaidenjmuruvan@gmail.com
                </a>
              </p>
            </div>

            {/* Accept / Cancel footer */}
            <div className="privacy-modal-footer">
              <button
                className="privacy-cancel"
                onClick={() => setShowPrivacyModal(false)}
              >
                Cancel
              </button>
              <button
                className="privacy-accept"
                onClick={() => {
                  setSignUpData({ ...signUpData, terms: true });
                  setShowPrivacyModal(false);
                }}
              >
                I Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Login;
