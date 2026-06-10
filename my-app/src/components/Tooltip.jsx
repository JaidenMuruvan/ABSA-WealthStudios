import { useState, useRef, useEffect } from "react";
import "../styles/Tooltip.css";

function Tooltip({ term, children }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    if (!visible) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setVisible(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [visible]);

  return (
    <span className="tooltip-wrap" ref={ref}>
      <span
        className="tooltip-trigger"
        onClick={() => setVisible((v) => !v)}
        onKeyDown={(e) => e.key === "Enter" && setVisible((v) => !v)}
        tabIndex={0}
        role="button"
        aria-expanded={visible}
        aria-label={`Explain ${term}`}
      >
        {term}
        <span className="tooltip-underline-dot" aria-hidden="true" />
      </span>
      {visible && (
        <span className="tooltip-popover" role="tooltip">
          <span className="tooltip-term-label">{term}</span>
          {children}
          <button
            className="tooltip-close"
            onClick={() => setVisible(false)}
            aria-label="Close explanation"
          >
            ✕
          </button>
        </span>
      )}
    </span>
  );
}

export default Tooltip;
