import { useUser } from "../context/UserContext";
import { useNavigate } from "react-router-dom";
import lock from "../assets/lock.svg";
import { useState, useEffect } from "react";
import "../styles/global.css";
import "./IndividualTracks.css";

function GlobalInvestorTrack() {
  const { currentUser, selectTrack, setTrackProgress } = useUser();
  const navigate = useNavigate();
  const [activeMilestone, setActiveMilestone] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  if (!currentUser) return <p>Please log in first.</p>;

  const TRACK_ID = "global-investor";
  const isActiveTrack = currentUser.strategyTracks?.selectedTrack === TRACK_ID;

  const milestones = [
    { id: "emergency-fund", title: "Build Emergency Fund" },
    { id: "investment-foundation", title: "Establish Investment Portfolio" },
    { id: "increase-contributions", title: "Reach 20% Contribution Rate" },
    { id: "global-diversification", title: "Diversify Internationally" },
    { id: "wealth-acceleration", title: "Reach Wealth Acceleration Stage" },
  ];

  // FIX: use correct TRACK_ID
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
    { year: "Year 1", focus: "Emergency Fund", milestones: ["emergency-fund"] },
    {
      year: "Year 2",
      focus: "Investment Foundation",
      milestones: ["investment-foundation"],
    },
    {
      year: "Year 3",
      focus: "Contribution Growth",
      milestones: ["increase-contributions"],
    },
    {
      year: "Year 4",
      focus: "Global Diversification",
      milestones: ["global-diversification"],
    },
    {
      year: "Year 5",
      focus: "Wealth Acceleration",
      milestones: ["wealth-acceleration"],
    },
  ];

  const getMilestoneStatus = (id) => trackProgress[id] || "Not Started";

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

  // Finance calculations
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
  const taxRate = finance.taxRate || 18;
  const afterTaxIncome = monthlyIncome * (1 - taxRate / 100);
  const monthlySurplus = afterTaxIncome - totalExpenses;
  const investmentContribution = finance.investments?.monthlyContribution || 0;

  // Readiness score
  let emergencyScore =
    emergencyTarget > 0
      ? Math.min(savingsBalance / emergencyTarget, 1) * 20
      : 0;
  let investmentScore =
    monthlyIncome > 0
      ? Math.min(investmentContribution / monthlyIncome / 0.2, 1) * 40
      : 0;
  let debtScore =
    monthlyDebt === 0 ? 20 : 20 * (1 - Math.min(monthlyDebt / 20000, 1));
  let surplusScore =
    monthlySurplus > 0 ? Math.min(monthlySurplus / 20000, 1) * 20 : 0;
  const readinessScore = Math.round(
    emergencyScore + investmentScore + debtScore + surplusScore,
  );

  const getReadinessStatus = () => {
    if (readinessScore < 40) return "Early Investor";
    if (readinessScore < 70) return "Building Wealth";
    if (readinessScore < 90) return "Advanced Investor";
    return "Global Wealth Builder";
  };

  const getReadinessDesc = () => {
    if (readinessScore < 40)
      return "Start with your emergency fund and a basic TFSA investment before scaling globally.";
    if (readinessScore < 70)
      return "You're building the habits of a long-term investor. Consistency now creates compounding later.";
    if (readinessScore < 90)
      return "Your investment profile is strong. Focus on increasing contributions and global exposure.";
    return "Your financial profile supports an aggressive, globally diversified investment strategy.";
  };

  const getRecommendations = () => {
    const recs = [];
    if (emergencyTarget > 0) {
      const pct = Math.round((savingsBalance / emergencyTarget) * 100);
      if (pct < 100)
        recs.push(
          `Your emergency fund is ${pct}% complete. Without this buffer, a market downturn combined with a personal financial shock could force you to sell investments at a loss.`,
        );
    }
    if (investmentContribution < monthlyIncome * 0.15) {
      recs.push(
        `You're currently investing R${investmentContribution.toLocaleString()}/month. The Global Investor track targets 20% of income (R${Math.round(monthlyIncome * 0.2).toLocaleString()}/month). Increase contributions by R${Math.round(monthlyIncome * 0.2 - investmentContribution).toLocaleString()} to hit this target.`,
      );
    }
    if (monthlyDebt > 0)
      recs.push(
        `R${monthlyDebt.toLocaleString()} in debt repayments is capital that could be compounding globally. Clearing debt within 24 months significantly accelerates your investment trajectory.`,
      );
    if (monthlySurplus < 8000 && monthlySurplus >= 0)
      recs.push(
        "A thin monthly surplus limits how aggressively you can invest. Review your expense categories — on a high-growth track, every R1,000 redirected to investments is worth R1,610 over 5 years at 10% returns.",
      );
    if (investmentContribution >= monthlyIncome * 0.15)
      recs.push(
        "Your contribution rate is strong. Next step: ensure at least 40% of your portfolio is in offshore/global assets to reduce South Africa-specific risk.",
      );
    if (recs.length === 0)
      recs.push(
        "Your investor profile is excellent. Focus on rebalancing your portfolio annually and ensuring your global allocation is growing.",
      );
    return recs;
  };

  const getMilestoneInfo = (id) =>
    ({
      "emergency-fund": {
        why: "Global investing requires emotional discipline during market downturns. Without an emergency fund, a personal financial shock forces you to sell at exactly the wrong time, locking in losses and destroying years of compounding.",
        how: "Save 3 months of essential expenses in a liquid account before committing to aggressive investing. This is your circuit breaker.",
        tip: "💡 On this track, 3 months is sufficient- the goal is protection without keeping too much idle cash that should be in the market.",
      },
      "investment-foundation": {
        why: "A global investment portfolio doesn't need to start complex. The most important step is simply starting, time in the market beats timing the market every time.",
        how: "Open a TFSA with EasyEquities or Satrix. Begin with a single global ETF (Satrix MSCI World or Ashburton Global 1200). Automate contributions monthly.",
        tip: "💡 The S&P 500 has returned an average of 10% annually over the past 50 years, including crashes. R1 000 invested in 1974 would be worth over R1.1M today.",
      },
      "increase-contributions": {
        why: "At 20% of income invested, compound interest starts doing meaningful heavy lifting. Below 10%, you're saving, above 20% you're building wealth at a fundamentally different pace.",
        how: "Each annual salary review, commit to allocating at least half of any increase to investments before lifestyle inflation can absorb it.",
        tip: "💡 R5 000/month at 10% annual return for 5 years = R390 000. R8 000/month = R624 000. The gap between 20% and 15% invested is not 5%, it's a R234 000 difference over 5 years.",
      },
      "global-diversification": {
        why: "South Africa is less than 0.4% of world market cap. Concentrating your wealth in one country, especially one with currency and political risk- is a structural disadvantage most investors don't consciously choose.",
        how: "Target 50–60% global equity (Satrix MSCI World, S&P 500 ETF), 20% SA equity (Satrix 40), 10% emerging markets, 10% bonds. Use a forex platform (EasyEquities USD account) for direct offshore access.",
        tip: "💡 Rand weakness works in your favour as an offshore investor. If the ZAR depreciates 10% and your offshore fund returns 10%, you've effectively earned 21% in rand terms.",
      },
      "wealth-acceleration": {
        why: "Wealth acceleration is when your investment returns begin outpacing your contributions, the point where your money genuinely starts working harder than you do. On this track, it typically begins in years 4–5.",
        how: "At this stage, focus on keeping costs low (expense ratios below 0.5%), maintaining rebalancing discipline, and not interrupting compounding with unnecessary withdrawals.",
        tip: "💡 A R500 000 portfolio at 10% annual return earns R50 000/year passively, the equivalent of investing R4 167/month. This is the compounding snowball becoming visible.",
      },
    })[id] || { why: "", how: "", tip: "" };

  return (
    <div className="dashboard">
      {/* HERO */}
      <div className="track-hero">
        <div className="track-hero-left">
          <span className="track-hero-tag">Strategy Track</span>
          <h1>Global Investor Path</h1>
          <p className="track-hero-sub">
            Build a globally diversified portfolio over 5 years — aggressive
            contributions, offshore exposure, and long-term wealth acceleration.
          </p>
        </div>
        <div className="track-hero-right">
          {isActiveTrack ? (
            <span className="track-active-pill">✓ Active Track</span>
          ) : (
            <button
              className="track-start-btn"
              onClick={() => selectTrack(TRACK_ID)}
            >
              Start This Track
            </button>
          )}
        </div>
      </div>

      <div className="track-inner">
        {/* READINESS PANEL */}
        <div className="readiness-panel">
          <h2>Investor Readiness Score</h2>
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

          {/* MILESTONES */}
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

        {/* RECOMMENDATIONS */}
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

export default GlobalInvestorTrack;
