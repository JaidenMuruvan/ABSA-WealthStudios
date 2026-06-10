import { useUser } from "../context/UserContext";
import { useNavigate } from "react-router-dom";
import lock from "../assets/lock.svg";
import { useState, useEffect } from "react";
import "../styles/global.css";
import "./IndividualTracks.css";

function FirstPropertyTrack() {
  const { currentUser, selectTrack, setTrackProgress } = useUser();
  const navigate = useNavigate();
  const [activeMilestone, setActiveMilestone] = useState(null);

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  if (!currentUser) {
    return <p>Please log in first.</p>;
  }

  const TRACK_ID = "first-property";
  const isActiveTrack = currentUser.strategyTracks?.selectedTrack === TRACK_ID;

  const milestones = [
    { id: "emergency-fund", title: "Build 3–6 Month Emergency Fund" },
    { id: "reduce-debt", title: "Reduce High-Interest Debt" },
    { id: "save-deposit", title: "Save Property Deposit (10–20%)" },
    { id: "improve-credit", title: "Improve Credit Score" },
    { id: "purchase-property", title: "Purchase First Property" },
  ];

  const trackProgress =
    currentUser.strategyTracks?.tracks?.[TRACK_ID]?.progress || {};

  const handleStatusChange = (milestoneId, status) => {
    const milestoneIndex = milestones.findIndex((m) => m.id === milestoneId);
    let updatedProgress = { ...trackProgress };
    updatedProgress[milestoneId] = status;
    if (status === "Not Started") {
      for (let i = milestoneIndex + 1; i < milestones.length; i++) {
        updatedProgress[milestones[i].id] = "Not Started";
      }
    }
    setTrackProgress(TRACK_ID, updatedProgress);
  };

  const timeline = [
    {
      year: "Year 1",
      focus: "Emergency Fund",
      milestones: ["emergency-fund"],
    },
    {
      year: "Year 2",
      focus: "Debt Reduction",
      milestones: ["reduce-debt"],
    },
    {
      year: "Year 3",
      focus: "Deposit Growth",
      milestones: ["save-deposit"],
    },
    {
      year: "Year 4",
      focus: "Credit + Final Preparation",
      milestones: ["improve-credit"],
    },
    {
      year: "Year 5",
      focus: "Purchase Property",
      milestones: ["purchase-property"],
    },
  ];

  const getMilestoneStatus = (id) => {
    return trackProgress[id] || "Not Started";
  };

  const getYearStatus = (yearMilestones) => {
    const statuses = yearMilestones.map(getMilestoneStatus);

    if (statuses.every((s) => s === "Done")) return "Done";
    if (statuses.some((s) => s === "In Progress" || s === "Done"))
      return "In Progress";

    return "Not Started";
  };

  const totalMilestones = milestones.length;

  const completedMilestones = milestones.filter(
    (m) => getMilestoneStatus(m.id) === "Done",
  ).length;

  const overallProgress = (completedMilestones / totalMilestones) * 100;
  const spineHeight = `${overallProgress}%`;

  const isMilestoneUnlocked = (index) => {
    if (index === 0) return true;
    return getMilestoneStatus(milestones[index - 1].id) === "Done";
  };

  const statusClass = (status) => "status-" + status.replace(" ", "-");

  // CALCULATIONS
  const finance = currentUser.finance || {};
  const monthlyIncome = finance.monthlyIncome || 0;
  const expenses = finance.expenses || {};
  const totalExpenses = Object.values(expenses).reduce(
    (s, v) => s + (Number(v) || 0),
    0,
  );
  const monthlyDebt = (expenses.loan || 0) + (expenses.credit_card || 0);
  const savingsBalance = finance.savings?.currentBalance || 0;
  const emergencyTarget = finance.goals?.emergencyFundTarget || 0;
  const depositTarget = finance.goals?.propertyDepositTarget || 0;
  const taxRate = finance.taxRate || 18;
  const afterTaxIncome = monthlyIncome * (1 - taxRate / 100);
  const monthlySurplus = afterTaxIncome - totalExpenses;

  // Readiness score
  let emergencyScore =
    emergencyTarget > 0
      ? Math.min(savingsBalance / emergencyTarget, 1) * 30
      : 0;
  let debtScore =
    monthlyDebt === 0 ? 25 : 25 * (1 - Math.min(monthlyDebt / 20000, 1));
  let surplusScore =
    monthlySurplus > 0 ? Math.min(monthlySurplus / 20000, 1) * 25 : 0;
  let depositScore =
    depositTarget > 0 ? Math.min(savingsBalance / depositTarget, 1) * 20 : 0;
  const readinessScore = Math.round(
    emergencyScore + debtScore + surplusScore + depositScore,
  );

  const getReadinessStatus = () => {
    if (readinessScore < 40) return "Foundation Stage";
    if (readinessScore < 70) return "Building Momentum";
    if (readinessScore < 90) return "Almost Ready";
    return "Ready to Purchase";
  };

  const getReadinessDesc = () => {
    if (readinessScore < 40)
      return "Focus on financial stability before considering property purchase.";
    if (readinessScore < 70)
      return "You're making progress. Keep building savings and reducing debt.";
    if (readinessScore < 90)
      return "Nearly there — fine-tune your deposit savings and credit profile.";
    return "Your financial profile supports a serious property search.";
  };

  const getRecommendations = () => {
    const recs = [];
    if (emergencyTarget > 0) {
      const pct = Math.round((savingsBalance / emergencyTarget) * 100);
      if (pct < 100)
        recs.push(
          `Your emergency fund is ${pct}% complete (R${savingsBalance.toLocaleString()} of R${emergencyTarget.toLocaleString()}). Prioritise this before saving for a deposit.`,
        );
    }
    if (monthlyDebt > 0)
      recs.push(
        `R${monthlyDebt.toLocaleString()} in monthly debt payments is reducing your bond eligibility. Each rand cleared increases your borrowing capacity.`,
      );
    if (monthlySurplus <= 0)
      recs.push(
        "Your expenses currently exceed your take-home pay. Reduce non-essential spending before committing to property.",
      );
    else if (monthlySurplus < 10000)
      recs.push(
        `Your monthly surplus is R${monthlySurplus.toLocaleString()}. Consider cutting one major expense category to accelerate deposit savings.`,
      );
    if (depositTarget > 0) {
      const pct = Math.round((savingsBalance / depositTarget) * 100);
      if (pct < 100)
        recs.push(
          `Your deposit is ${pct}% funded. At R${Math.max(monthlySurplus, 0).toLocaleString()}/month saved, you'll reach your target in roughly ${Math.ceil((depositTarget - savingsBalance) / Math.max(monthlySurplus, 1))} months.`,
        );
    }
    if (recs.length === 0)
      recs.push(
        "Your financial snapshot looks strong. Stay consistent and begin shortlisting properties in your target area.",
      );
    return recs;
  };

  const getMilestoneInfo = (id) =>
    ({
      "emergency-fund": {
        why: "An emergency fund is non-negotiable before buying property. Bond repayments, levy increases, and maintenance costs can hit simultaneously — without a buffer, you risk defaulting.",
        how: "Save 3–6 months of essential expenses (rent, food, transport, debt) in a separate, high-interest savings account. Do not invest this money — it must be liquid.",
        tip: "💡 Use a 32-day notice account for better interest than a cheque account, while still keeping access within a month.",
      },
      "reduce-debt": {
        why: "Lenders calculate your bond affordability after subtracting all existing debt repayments from your income. High debt means a smaller bond — or no bond at all.",
        how: "Use the avalanche method: pay minimums on all debts, then throw every extra rand at the highest-interest debt first. Once cleared, roll that payment into the next debt.",
        tip: "💡 Closing a credit card account can temporarily dip your credit score. Rather reduce the limit than close the account entirely.",
      },
      "save-deposit": {
        why: "A 10% deposit is the minimum, but 20% eliminates transfer duty on properties under R1.1m and significantly reduces your monthly bond repayment and total interest paid.",
        how: "Open a dedicated savings account and automate a fixed monthly transfer on payday. Treat it as a non-negotiable expense, not discretionary savings.",
        tip: "💡 On a R1.5M property, a 10% deposit vs 20% deposit saves you roughly R2,800/month in bond repayments and hundreds of thousands in total interest over 20 years.",
      },
      "improve-credit": {
        why: "Your credit score determines the interest rate your bank offers. The difference between prime and prime+2% on a R1.2M bond over 20 years is over R400,000.",
        how: "Pay every account on time — even R5 late payments show up. Keep credit utilisation below 30%. Don't apply for new credit in the 6 months before your bond application.",
        tip: "💡 Check your free credit report on TransUnion or Experian. Dispute any errors — they are more common than you'd expect and can unfairly lower your score.",
      },
      "purchase-property": {
        why: "Buying property is the largest financial transaction most people make. A rushed decision can cost you far more than years of disciplined saving.",
        how: "Get pre-qualified first. Compare at least 3 banks' bond offers — even a 0.25% rate difference matters. Factor in transfer duties, bond registration fees, and a 1% buffer for moving and initial costs.",
        tip: "💡 Use a bond originator (like BetterBond or ooba) — it's free, they submit to multiple banks simultaneously, and often secure better rates than going directly.",
      },
    })[id] || { why: "", how: "", tip: "" };

  return (
    <div className="dashboard">
      {/* HERO */}
      <div className="track-hero">
        <div className="track-hero-left">
          <span className="track-hero-tag">Strategy Track</span>
          <h1>First Property Path</h1>
          <p className="track-hero-sub">
            A structured 5-year plan to own your first property — from emergency
            fund to title deed.
          </p>
        </div>
        <div className="track-hero-right">
          {isActiveTrack ? (
            <span className="track-active-pill">✓ Active Track</span>
          ) : (
            <button
              className="track-start-btn"
              onClick={() => {
                selectTrack(TRACK_ID);
              }}
            >
              Start This Track
            </button>
          )}
        </div>
      </div>

      <div className="track-inner">
        {/* READINESS PANEL */}
        <div className="readiness-panel">
          <h2>Property Readiness Score</h2>
          <div className="readiness-score-block">
            <span className="readiness-score">{readinessScore}</span>
            <span className="readiness-denom">/100</span>
          </div>
          <div className="readiness-right">
            <div className="readiness-status">{getReadinessStatus()}</div>
            <div className="readiness-bar">
              <div
                className="readiness-fill"
                style={{ width: `${readinessScore}%` }}
              />
            </div>
            <p className="readiness-desc">{getReadinessDesc()}</p>
          </div>
        </div>

        {/* TIMELINE + MILESTONES */}
        <div className="track-layout">
          {/* TIMELINE */}
          <div className="timeline-panel">
            <h2>5-Year Timeline</h2>
            <div className="timeline-track">
              <div
                className="timeline-spine-fill"
                style={{ height: spineHeight }}
              />
              {timeline.map((year) => {
                const status = getYearStatus(year.milestones);
                const sc = statusClass(status);
                return (
                  <div className="timeline-step" key={year.year}>
                    <div className={`timeline-node ${sc}`} />
                    <div className="timeline-step-content">
                      <span className="timeline-step-year">{year.year}</span>
                      <span className="timeline-step-focus">{year.focus}</span>
                      <span className={`timeline-step-status ${sc}`}>
                        {status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="timeline-percent">
              {Math.round(overallProgress)}% Complete
            </p>
          </div>

          {/* RIGHT — MILESTONES */}
          <div className="milestone-panel">
            <h2>Milestones</h2>
            {milestones.map((milestone, index) => {
              const unlocked = isMilestoneUnlocked(index);
              const status = getMilestoneStatus(milestone.id);
              const sc = statusClass(status);
              return (
                <div
                  className={`milestone-card ${sc} ${!unlocked ? "locked" : ""}`}
                  key={milestone.id}
                >
                  <div className="milestone-card-header">
                    <h3>{milestone.title}</h3>
                    {!unlocked && (
                      <span className="locked-badge">
                        <img
                          src={lock}
                          alt="Locked Milestone"
                          className="icon-image"
                        />
                      </span>
                    )}
                  </div>
                  <span className={`milestone-status-badge ${sc}`}>
                    {status}
                  </span>
                  <div className="button-group">
                    <button
                      className="btn-not-started"
                      disabled={!unlocked}
                      onClick={() =>
                        handleStatusChange(milestone.id, "Not Started")
                      }
                    >
                      Not Started
                    </button>
                    <button
                      className="btn-in-progress"
                      disabled={!unlocked}
                      onClick={() =>
                        handleStatusChange(milestone.id, "In Progress")
                      }
                    >
                      In Progress
                    </button>
                    <button
                      className="btn-done"
                      disabled={!unlocked}
                      onClick={() => handleStatusChange(milestone.id, "Done")}
                    >
                      Done
                    </button>
                    <button
                      className="btn-learn-more"
                      onClick={() => setActiveMilestone(milestone.id)}
                    >
                      Learn More
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* BOTTOM — RECOMMENDATIONS (we’ll expand this next) */}
        <div className="recommendation-panel">
          <h2>Smart Recommendations</h2>
          <ul className="rec-list">
            {getRecommendations().map((rec, i) => (
              <li className="rec-item" key={i}>
                <span className="rec-bullet" />
                {rec}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* MILESTONE MODAL */}
      {activeMilestone &&
        (() => {
          const milestone = milestones.find((m) => m.id === activeMilestone);
          const info = getMilestoneInfo(activeMilestone);
          return (
            <div
              className="modal-overlay"
              onClick={() => setActiveMilestone(null)}
            >
              <div
                className="milestone-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="milestone-modal-header">
                  <span className="milestone-modal-tag">Milestone Guide</span>
                  <h2>{milestone?.title}</h2>
                </div>
                <div className="milestone-modal-body">
                  <div className="milestone-modal-why">
                    <span className="milestone-modal-label">
                      Why This Matters
                    </span>
                    <p className="milestone-modal-text">{info.why}</p>
                  </div>
                  <div className="milestone-modal-how">
                    <span className="milestone-modal-label">How To Do It</span>
                    <p className="milestone-modal-text">{info.how}</p>
                  </div>
                  {info.tip && (
                    <div className="milestone-modal-tip">{info.tip}</div>
                  )}
                </div>
                <div className="milestone-modal-footer">
                  <button
                    className="modal-close-btn"
                    onClick={() => setActiveMilestone(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
}

export default FirstPropertyTrack;
