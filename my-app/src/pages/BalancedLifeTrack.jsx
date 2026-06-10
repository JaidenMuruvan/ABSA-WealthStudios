import { useUser } from "../context/UserContext";
import { useNavigate } from "react-router-dom";
import lock from "../assets/lock.svg";
import { useState, useEffect } from "react";
import "../styles/global.css";
import "./IndividualTracks.css";

function BalancedLifeTrack() {
  const { currentUser, selectTrack, setTrackProgress } = useUser();
  const navigate = useNavigate();
  const [activeMilestone, setActiveMilestone] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  if (!currentUser) {
    return <p>Please log in first.</p>;
  }

  const TRACK_ID = "balanced-lifestyle";
  const isActiveTrack = currentUser.strategyTracks?.selectedTrack === TRACK_ID;

  const milestones = [
    { id: "emergency-fund", title: "Build 3-Month Emergency Fund" },
    { id: "open-investment", title: "Open TFSA or Investment Account" },
    { id: "increase-contributions", title: "Reach 15% Investment Rate" },
    { id: "diversify-portfolio", title: "Diversify Across Asset Classes" },
    { id: "lifestyle-stability", title: "Reach Lifestyle Stability" },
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
    { year: "Year 1", focus: "Emergency Fund", milestones: ["emergency-fund"] },
    {
      year: "Year 2",
      focus: "Start Investing",
      milestones: ["open-investment"],
    },
    {
      year: "Year 3",
      focus: "Contribution Growth",
      milestones: ["increase-contributions"],
    },
    {
      year: "Year 4",
      focus: "Portfolio Diversification",
      milestones: ["diversify-portfolio"],
    },
    {
      year: "Year 5",
      focus: "Lifestyle Stability",
      milestones: ["lifestyle-stability"],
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
  const taxRate = finance.taxRate || 18;
  const afterTaxIncome = monthlyIncome * (1 - taxRate / 100);
  const monthlySurplus = afterTaxIncome - totalExpenses;
  const investmentContribution = finance.investments?.monthlyContribution || 0;

  // Readiness score
  let emergencyScore =
    emergencyTarget > 0
      ? Math.min(savingsBalance / emergencyTarget, 1) * 25
      : 0;
  let investmentScore =
    monthlyIncome > 0
      ? Math.min(investmentContribution / monthlyIncome / 0.15, 1) * 30
      : 0;
  let debtScore =
    monthlyDebt === 0 ? 20 : 20 * (1 - Math.min(monthlyDebt / 15000, 1));
  let surplusScore =
    monthlySurplus > 0 ? Math.min(monthlySurplus / 15000, 1) * 25 : 0;
  const readinessScore = Math.round(
    emergencyScore + investmentScore + debtScore + surplusScore,
  );

  const getReadinessStatus = () => {
    if (readinessScore < 40) return "Getting Started";
    if (readinessScore < 70) return "Building Consistency";
    if (readinessScore < 90) return "Financially Balanced";
    return "Strong Financial Position";
  };

  const getReadinessDesc = () => {
    if (readinessScore < 40)
      return "Begin with your emergency fund, it's the foundation for everything else.";
    if (readinessScore < 70)
      return "You're building good habits. Consistency over the next few years will compound powerfully.";
    if (readinessScore < 90)
      return "Your balance between lifestyle and investing is strong. Small optimisations will take you further.";
    return "You've built a genuinely balanced financial life. Your money is working for you.";
  };

  const getRecommendations = () => {
    const recs = [];
    if (emergencyTarget > 0) {
      const pct = Math.round((savingsBalance / emergencyTarget) * 100);
      if (pct < 100)
        recs.push(
          `Emergency fund is ${pct}% complete. Until this is fully funded, hold off on increasing investment contributions.`,
        );
    }
    if (investmentContribution < monthlyIncome * 0.1) {
      recs.push(
        `You're investing R${investmentContribution.toLocaleString()}/month. Aim for at least 10% of gross income (R${Math.round(monthlyIncome * 0.1).toLocaleString()}/month) to build meaningful wealth over 5 years.`,
      );
    } else if (investmentContribution < monthlyIncome * 0.15) {
      recs.push(
        `You're investing ${Math.round((investmentContribution / monthlyIncome) * 100)}% of income - good, but the 15% benchmark on this track unlocks the highest readiness score. Consider a small increase.`,
      );
    }
    if (monthlyDebt > 0)
      recs.push(
        `R${monthlyDebt.toLocaleString()} in monthly debt reduces money available for investing. Clearing this frees capital for compounding growth.`,
      );
    if (monthlySurplus < 5000 && monthlySurplus >= 0)
      recs.push(
        "Your monthly surplus is tight. Review your lifestyle spending categories for one item you could reduce by R500–R1 000, that's R6 000–R12 000 more invested per year.",
      );
    if (recs.length === 0)
      recs.push(
        "Your financial balance is excellent. Stay consistent and review your asset allocation annually to ensure it still matches your goals.",
      );
    return recs;
  };

  const getMilestoneInfo = (id) =>
    ({
      "emergency-fund": {
        why: "Without an emergency fund, any financial shock - job loss, medical cost, car repair, forces you to sell investments at the wrong time, destroying compounding. A buffer lets your portfolio grow undisturbed.",
        how: "Save 3 months of essential expenses (not 6 - this track balances protection with growth). Keep it in a 32-day notice account for better interest while maintaining reasonable access.",
        tip: "💡 R3 000/month saved over 5 months can cover a typical professional's 3-month emergency fund. Set up an automatic transfer the day after payday.",
      },
      "open-investment": {
        why: "A Tax-Free Savings Account (TFSA) is the most powerful financial tool available to us South Africans. All growth - dividends, interest, capital gains is completely tax-free. Missing even one year of contributions is an opportunity you can't recover.",
        how: "Open a TFSA with a provider like EasyEquities, Satrix, or your bank. Invest in a broad market ETF (e.g. Satrix MSCI World or Satrix 40). Contribute up to R36 000/year.",
        tip: "💡 Over 5 years, maxing out your TFSA at R36 000/year at 9% return grows to approximately R220 000 completely tax-free. Over 20 years this becomes life-changing.",
      },
      "increase-contributions": {
        why: "The difference between investing 5% and 15% of your income isn't just 10% more money, it's a fundamentally different financial trajectory. At 15%, compound growth starts visibly accelerating.",
        how: "Each time you get a salary increase, allocate at least 50% of the raise to investments before adjusting lifestyle. This prevents lifestyle inflation from absorbing your gains.",
        tip: "💡 R3 000/month at 9% annual return for 5 years = R225 000. R6 000/month under the same conditions = R450 000. Doubling your contribution doubles your outcome.",
      },
      "diversify-portfolio": {
        why: "Holding everything in one asset class or one market means one bad event can significantly damage your portfolio. Diversification doesn't eliminate risk, it ensures you're not exposed to the same risk everywhere.",
        how: "A simple balanced portfolio for this track: 60% global equity ETF, 20% local equity ETF, 10% bonds, 10% money market or cash. Rebalance annually.",
        tip: "💡 Correlation matters more than the number of assets. 10 ETFs that all track the S&P 500 are not diversified. One global ETF plus one bond ETF is genuinely diversified.",
      },
      "lifestyle-stability": {
        why: "Lifestyle stability means your financial commitments, investments, and spending habits are all sustainable simultaneously, without constant stress or sacrifice. This is the foundation for the decades ahead.",
        how: "Review your monthly numbers: are you consistently investing? Is your emergency fund intact? Is your lifestyle still within 50–60% of take-home? If yes to all three, you've reached stability.",
        tip: "💡 At this stage, focus on increasing income rather than cutting expenses. Earning more while keeping your spending rate stable creates dramatically accelerating financial progress.",
      },
    })[id] || { why: "", how: "", tip: "" };

  return (
    <div className="dashboard">
      {/* HERO */}
      <div className="track-hero">
        <div className="track-hero-left">
          <span className="track-hero-tag">Strategy Track</span>
          <h1>Balanced Lifestyle & Investing</h1>
          <p className="track-hero-sub">
            Build lasting wealth without sacrificing the life you want -
            sustainable habits, consistent investing, and measured growth over 5
            years.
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
          <h2>Financial Balance Score</h2>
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

export default BalancedLifeTrack;
