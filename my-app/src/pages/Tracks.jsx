import "../styles/global.css";
import home from "../assets/home.svg";
import balance from "../assets/balance.svg";
import globe from "../assets/globe.svg";
import bulb from "../assets/bulb.svg";
import warning from "../assets/warning.svg";
import alert from "../assets/red-warning.svg";
import "./Tracks.css";
import { strategyTracks } from "../../data/StrategyTracks";
import { useUser } from "../context/UserContext";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const TRACK_META = {
  "first-property": {
    icon: <img src={home} alt="Home Track" className="icon-image" />,
    accent: "#1a7a1e",
    accentLight: "rgba(26, 122, 30, 0.08)",
    highlights: ["Low risk", "Asset-backed", "5-year horizon"],
    route: "/tracks/first-property",
  },
  "balanced-lifestyle": {
    icon: <img src={balance} alt="Balance Track" className="icon-image" />,
    accent: "#cc7a00",
    accentLight: "rgba(204, 122, 0, 0.08)",
    highlights: ["Medium risk", "Flexible", "Diversified"],
    route: "/tracks/balanced-lifestyle",
  },
  "global-investor": {
    icon: <img src={globe} alt="Globe Track" className="icon-image" />,
    accent: "#0077b6",
    accentLight: "rgba(0, 119, 182, 0.08)",
    highlights: ["High risk", "Global exposure", "Growth focus"],
    route: "/tracks/global-investor",
  },
};

const RISK_COLORS = {
  Low: { bg: "rgba(26, 122, 30, 0.1)", color: "#1a7a1e" },
  Medium: { bg: "rgba(204, 122, 0, 0.1)", color: "#cc7a00" },
  High: { bg: "rgba(204, 0, 0, 0.1)", color: "#cc0000" },
};

function Tracks() {
  const { currentUser, selectTrack } = useUser();
  const navigate = useNavigate();
  const [activeModal, setActiveModal] = useState(null);
  const [switchWarning, setSwitchWarning] = useState(null);

  if (!currentUser) {
    return <p>Please log in first.</p>;
  }

  const selectedTrack = currentUser.strategyTracks?.selectedTrack;

  // Navigates to the specific track page without selecting
  const handleView = (trackId) => {
    const meta = TRACK_META[trackId];
    if (meta?.route) navigate(meta.route);
  };

  // Called when user confirms they want to start track
  const confirmStartTrack = (trackId) => {
    selectTrack(trackId);
    setSwitchWarning(null);
    const meta = TRACK_META[trackId];
    if (meta?.route) navigate(meta.route);
  };

  // Attempt to start track, show warning if another track is already active
  const handleStartTrack = (track) => {
    if (selectedTrack && selectedTrack !== track.id) {
      setSwitchWarning(track);
    } else {
      confirmStartTrack(track.id);
    }
  };

  return (
    <div className="tracks-page">
      {/* PAGE HERO */}
      <div className="tracks-hero page-animate-banner">
        <div className="tracks-hero-left">
          <span className="tracks-hero-tag">Strategy Tracks</span>
          <h1 className="tracks-hero-heading">Choose Your Financial Path</h1>
          <p className="tracks-hero-sub">
            Each track is a structured 5-year financial plan tailored to a
            different goal, from property ownership to global investing. Browse
            any track freely, then start the one that aligns with your
            priorities.
          </p>
        </div>
        <div className="tracks-hero-right">
          <div className="tracks-stats-pill">
            <span className="tsp-number">3</span>
            <span className="tsp-label">Tracks Available</span>
          </div>
          <div className="tracks-stats-pill">
            <span className="tsp-number">5</span>
            <span className="tsp-label">Year Horizon</span>
          </div>
          {selectedTrack && (
            <div className="tracks-stats-pill active-pill">
              <span className="tsp-number">✓</span>
              <span className="tsp-label">Track Active</span>
            </div>
          )}
        </div>
      </div>

      {/* TRACK CARDS */}
      <div className="tracks-grid page-animate-grid">
        {strategyTracks.map((track) => {
          const meta = TRACK_META[track.id] || TRACK_META["balanced-lifestyle"];
          const riskStyle = RISK_COLORS[track.risk] || RISK_COLORS["Medium"];
          const isSelected = selectedTrack === track.id;

          return (
            <div
              className={`track-card ${isSelected ? "track-card--active" : ""}`}
              key={track.id}
              style={{
                "--track-accent": meta.accent,
                "--track-accent-light": meta.accentLight,
              }}
            >
              {/* CARD TOP */}
              <div className="tc=top">
                <div className="tc-icon-row">
                  <span className="tc-icon">{meta.icon}</span>
                  {isSelected && (
                    <span className="tc-active-badge">Active Track</span>
                  )}
                </div>
                <h2 className="tc-title">{track.title}</h2>
                <p className="tc-description">{track.description}</p>
              </div>

              {/* BADGES */}
              <div className="tc-badges">
                {meta.highlights.map((h) => (
                  <span className="tc-badge" key={h}>
                    {h}
                  </span>
                ))}
              </div>

              {/* META ROW */}
              <div className="tc-meta-row">
                <div className="tc-meta-item">
                  <span className="tc-meta-label">Risk</span>
                  <span
                    className="tc-risk-tag"
                    style={{ background: riskStyle.bg, color: riskStyle.color }}
                  >
                    {track.risk}
                  </span>
                </div>
                <div className="tc-meta-item">
                  <span className="tc-meta-label">Saving Intensity</span>
                  <span className="tc-saving-tag">{track.savingIntensity}</span>
                </div>
              </div>

              {/* INTENSITY BAR */}
              <div className="tc-intensity-bar">
                <div className="tc-intensity-bar">
                  <div
                    className={`tc-intensity-fill ${track.savingIntensity}`}
                    style={{ background: meta.accent }}
                  ></div>
                </div>
              </div>

              {/* TRADEOFF BLURB */}

              <div
                className="tc-tradeoff"
                style={{
                  background: meta.accentLight,
                  borderLeft: `3px solid ${meta.accent}`,
                }}
              >
                <span className="tc-tradeoff-label">Trade-off</span>
                <p className="tc-tradeoff-text">
                  {track.tradeoffs?.split(".")[0]}
                </p>
              </div>

              {/* ACTIONS */}
              <div className="tc-actions">
                <button
                  className="tc-btn tc-btn--view"
                  style={{
                    borderColor: meta.accent,
                    color: meta.accent,
                  }}
                  onClick={() => handleView(track.id)}
                >
                  {isSelected ? "Continue Track" : "View Track"}
                </button>
                <button
                  className="tc-btn tc-btn--learn"
                  onClick={() => setActiveModal(track)}
                >
                  Learn More
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* TRACK MODAL */}
      {activeModal &&
        (() => {
          const meta =
            TRACK_META[activeModal.id] || TRACK_META["balanced-lifestyle"];
          const isSelected = selectedTrack === activeModal.id;
          return (
            <div className="modal-overlay" onClick={() => setActiveModal(null)}>
              <div
                className="modal-content tracks-modal"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div
                  className="modal-track-header"
                  style={{
                    background: `linear-gradient(135deg, ${meta.accent}22, ${meta.accent}08)`,
                    borderBottom: `2px solid ${meta.accent}33`,
                  }}
                >
                  <span className="modal-track-icon">{meta.icon}</span>
                  <div>
                    <h2>{activeModal.title}</h2>
                    <p className="modal-track-sub">5-Year Strategy Overview</p>
                  </div>
                </div>

                <div className="modal-sections">
                  <div className="modal-section">
                    <h3>Strategy Philosophy</h3>
                    <p>{activeModal.philosophy}</p>
                  </div>

                  {activeModal.keyPrinciples && (
                    <div className="modal-section">
                      <h3>Key Principles</h3>
                      <div className="modal-principles">
                        {activeModal.keyPrinciples.map((p, i) => (
                          <div className="modal-principle-item" key={i}>
                            <div
                              className="modal-roadmap-dot"
                              style={{ background: meta.accent }}
                            />
                            <span>{p}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="modal-section">
                    <h3>5-Year Roadmap</h3>
                    <div className="modal-roadmap">
                      {activeModal.roadmap?.map((item, i) => (
                        <div className="modal-roadmap-item" key={i}>
                          <div
                            className="modal-roadmap-year"
                            style={{
                              background: meta.accent,
                              color: "#fff",
                            }}
                          >
                            Y{i + 1}
                          </div>
                          <span>{item.replace(/^Year \d+:\s*/, "")}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {activeModal.warnings && (
                    <div className="modal-section">
                      <h3>
                        <img
                          src={warning}
                          alt="Warning"
                          className="image-icon"
                        />{" "}
                        Warnings
                      </h3>
                      <div className="modal-warnings">
                        {activeModal.warnings.map((w, i) => (
                          <div className="modal-warning-item" key={i}>
                            <span>{w}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeModal.examples && (
                    <div className="modal-section">
                      <h3>Real-World Examples</h3>
                      <div className="modal-examples">
                        {activeModal.examples.map((ex, i) => (
                          <div className="modal-example-item" key={i}>
                            <span className="modal-example-icon">
                              <img
                                src={bulb}
                                alt="Light Bulb"
                                className="icon-image"
                              />
                            </span>
                            <span>{ex}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="modal-two-col">
                    <div className="modal-section">
                      <h3>Best For</h3>
                      <p>{activeModal.bestFor}</p>
                    </div>
                    <div className="modal-section">
                      <h3>Expected Outcome</h3>
                      <p>{activeModal.outcome}</p>
                    </div>
                  </div>
                </div>

                <div className="modal-actions">
                  {isSelected ? (
                    <button
                      className="tc-btn tc-btn--view"
                      style={{ borderColor: meta.accent, color: meta.accent }}
                      onClick={() => {
                        setActiveModal(null);
                        handleView(activeModal.id);
                      }}
                    >
                      Continue Track
                    </button>
                  ) : (
                    <button
                      className="tc-btn tc-btn--select"
                      onClick={() => {
                        setActiveModal(null);
                        handleStartTrack(activeModal);
                      }}
                    >
                      Start This Track
                    </button>
                  )}
                  <button
                    className="tc-btn tc-btn--learn"
                    onClick={() => setActiveModal(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {/* SWITCH WARNING MODAL */}
      {switchWarning &&
        (() => {
          const meta =
            TRACK_META[switchWarning.id] || TRACK_META["balanced-lifestyle"];
          const currentMeta =
            TRACK_META[selectedTrack] || TRACK_META["balanced-lifestyle"];
          const currentTrackData = strategyTracks.find(
            (t) => t.id === selectedTrack,
          );
          return (
            <div
              className="modal-overlay"
              onClick={() => setSwitchWarning(null)}
            >
              <div
                className="modal-content warning-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="warning-modal-header">
                  <span className="warning-icon">
                    <img
                      src={alert}
                      alt="Warning Alert"
                      className="icon-image"
                    />
                  </span>
                  <h2>Switch Active Track?</h2>
                </div>
                <div className="warning-modal-body">
                  <p>
                    You currently have the{" "}
                    <strong>{currentTrackData?.title}</strong> track active.
                  </p>
                  <p>
                    Starting the <strong>{switchWarning.title}</strong> track
                    will reset your current milestone progress. This cannot be
                    undone.
                  </p>
                  <div className="warning-note">
                    Your financial data (income, expenses, savings) will not be
                    affected, only track progress will be cleared.
                  </div>
                </div>
                <div className="warning-modal-actions">
                  <button
                    className="tc-btn tc-btn--learn"
                    onClick={() => setSwitchWarning(null)}
                  >
                    Keep Current Track
                  </button>
                  <button
                    className="tc-btn tc-btn--select"
                    onClick={() => confirmStartTrack(switchWarning.id)}
                  >
                    Switch Track
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
}

export default Tracks;
