import { useNudge } from "../context/NudgeContext";
import "../styles/NudgeToast.css";

const TYPE_CONFIG = {
  warning: { icon: "⚠️", bar: "#cc7a00" },
  success: { icon: "✓", bar: "#1a7a1e" },
  info: { icon: "💡", bar: "#3838ba" },
  milestone: { icon: "🏆", bar: "#e81313" },
};

function NudgeToast() {
  const { activeNudges, dismissNudge, dismissAll } = useNudge();

  if (!activeNudges || activeNudges.length === 0) return null;

  return (
    <div className="nudge-stack" role="region" aria-label="Notifications">
      {activeNudges.length > 1 && (
        <button className="nudge-dismiss-all" onClick={dismissAll}>
          Dismiss all
        </button>
      )}
      {activeNudges.map((nudge) => {
        const config = TYPE_CONFIG[nudge.type] || TYPE_CONFIG.info;
        return (
          <div
            key={nudge.id}
            className={`nudge-toast nudge-${nudge.type}`}
            role="alert"
          >
            <div className="nudge-bar" style={{ background: config.bar }} />
            <div className="nudge-body">
              <div className="nudge-header">
                <span className="nudge-icon">{config.icon}</span>
                <span className="nudge-title">{nudge.title}</span>
              </div>
              <p className="nudge-message">{nudge.message}</p>
            </div>
            <button
              className="nudge-close"
              onClick={() => dismissNudge(nudge.id)}
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default NudgeToast;
