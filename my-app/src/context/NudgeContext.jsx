import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { useUser } from "./UserContext";

const NudgeContext = createContext();

// NUDGE DEFINITIONS
// Each nudge has an id, type (warning, success, info, milestone), title, message (finance), condition (finance)

const NUDGE_RULES = [
  // OVERSPENDING
  {
    id: "overspending",
    type: "warning",
    title: "You're spending more than you earn",
    message: () =>
      "Your total expenses exceed your take-home pay this month. Review your expense categories to find where you can cut back.",
    condition: (f, net) => net < 0 && net !== null,
  },

  // LOW SAVINGS RATE
  {
    id: "low-savings",
    type: "warning",
    title: "Savings rate below 10%",
    message: (f, net, rate) =>
      `You're saving ${rate.toFixed(1)}% of your take-home. Aim for at least 10% — even an extra R500/month compounds significantly over 5 years.`,
    condition: (f, net, rate) => net > 0 && rate > 0 && rate < 10,
  },

  // GOOD SAVINGS RATE
  {
    id: "good-savings",
    type: "success",
    title: "Strong savings discipline 🎉",
    message: (f, net, rate) =>
      `You're saving ${rate.toFixed(1)}% of take-home — above the 20% benchmark. Keep this up and your financial position will compound powerfully.`,
    condition: (f, net, rate) => rate >= 20,
  },

  // HIGH DEBT-TO-INCOME
  {
    id: "high-dti",
    type: "warning",
    title: "High debt-to-income ratio",
    message: (f, net, rate, dti) =>
      `Your debt payments are ${dti.toFixed(0)}% of gross income. Most lenders cap bond eligibility at 35% — reducing this now will improve your borrowing capacity.`,
    condition: (f, net, rate, dti) => dti > 35,
  },

  // HIGH HOUSING COST
  {
    id: "high-housing",
    type: "warning",
    title: "Housing above 30% of take-home",
    message: (f, net, rate, dti, housing) =>
      `Housing costs are ${housing.toFixed(0)}% of your take-home pay. The recommended ceiling is 30% — this is limiting your ability to save and invest.`,
    condition: (f, net, rate, dti, housing) => housing > 35,
  },

  // EMERGENCY FUND NEAR COMPLETE
  {
    id: "emergency-nearly-done",
    type: "info",
    title: "Emergency fund almost there",
    message: (f, net, rate, dti, housing, emPct) =>
      `Your emergency fund is ${emPct.toFixed(0)}% funded. You're close — once this is complete, you can redirect surplus to investing.`,
    condition: (f, net, rate, dti, housing, emPct) =>
      emPct >= 80 && emPct < 100,
  },

  // EMERGENCY FUND COMPLETE
  {
    id: "emergency-complete",
    type: "milestone",
    title: "Emergency fund fully funded! 🏆",
    message: () =>
      "Your 3–6 month emergency buffer is in place. This is the most important financial milestone — you're now protected against unexpected shocks.",
    condition: (f, net, rate, dti, housing, emPct) => emPct >= 100,
  },

  // NO INCOME ENTERED
  {
    id: "no-income",
    type: "info",
    title: "Add your income to get started",
    message: () =>
      "Enter your gross monthly income in the Money SnapShot to unlock personalised insights, readiness scores, and smart recommendations.",
    condition: (f) => !f.monthlyIncome || f.monthlyIncome === 0,
  },

  // TRACK MILESTONE REMINDER
  {
    id: "track-reminder",
    type: "info",
    title: "You have an active strategy track",
    message: (f, net, rate, dti, housing, emPct, trackName) =>
      `You're on the ${trackName} track. Check your milestones to see what to focus on next.`,
    condition: (f, net, rate, dti, housing, emPct, trackName) => !!trackName,
  },
];

// SARS TAX
const SARS_BRACKETS = [
  { min: 0, max: 237100, base: 0, rate: 0.18 },
  { min: 237101, max: 370500, base: 42678, rate: 0.26 },
  { min: 370501, max: 512800, base: 77362, rate: 0.31 },
  { min: 512801, max: 673000, base: 121475, rate: 0.36 },
  { min: 673001, max: 857900, base: 179147, rate: 0.39 },
  { min: 857901, max: 1817000, base: 251258, rate: 0.41 },
  { min: 1817001, max: Infinity, base: 644489, rate: 0.45 },
];
const PRIMARY_REBATE = 17235;

const calcMonthlyTax = (gross) => {
  if (!gross) return 0;
  const annual = gross * 12;
  const bracket = SARS_BRACKETS.find((b) => annual >= b.min && annual <= b.max);
  if (!bracket) return 0;
  const tax = Math.max(
    0,
    bracket.base + (annual - bracket.min) * bracket.rate - PRIMARY_REBATE,
  );
  return tax / 12;
};

const TRACK_NAMES = {
  "first-property": "First Property Path",
  "balanced-lifestyle": "Balanced Lifestyle",
  "global-investor": "Global Investor Path",
};

export const NudgeProvider = ({ children }) => {
  const { currentUser } = useUser();
  const [activeNudges, setActiveNudges] = useState([]);
  const [dismissedIds, setDismissedIds] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("dismissedNudges")) || [];
    } catch {
      return [];
    }
  });

  // Checks which nudges should fire based on current finance state
  const evaluateNudges = useCallback(() => {
    if (!currentUser) return;

    const f = currentUser.finance || {};
    const gross = Number(f.monthlyIncome) || 0;
    const monthlyTax = calcMonthlyTax(gross);
    const net = gross - monthlyTax;
    const expenses = f.expenses || {};
    const totalExpenses = Object.values(expenses).reduce(
      (s, v) => s + (Number(v) || 0),
      0,
    );
    const surplus = net - totalExpenses;
    const savingsRate = net > 0 ? (surplus / net) * 100 : 0;
    const debtTotal =
      (Number(expenses.loan) || 0) + (Number(expenses.credit_card) || 0);
    const dti = gross > 0 ? (debtTotal / gross) * 100 : 0;
    const housingTotal =
      (Number(expenses.rent) || 0) +
      (Number(expenses.rates) || 0) +
      (Number(expenses.utilities) || 0);
    const housingPct = net > 0 ? (housingTotal / net) * 100 : 0;
    const emTarget = Number(f.goals?.emergencyFundTarget) || 0;
    const emBalance = Number(f.savings?.currentBalance) || 0;
    const emPct = emTarget > 0 ? (emBalance / emTarget) * 100 : 0;
    const selectedTrack = currentUser.strategyTracks?.selectedTrack;
    const trackName = TRACK_NAMES[selectedTrack] || null;

    const args = [f, surplus, savingsRate, dti, housingPct, emPct, trackName];

    const fired = NUDGE_RULES.filter((rule) => {
      try {
        return rule.condition(...args);
      } catch {
        return false;
      }
    }).map((rule) => ({
      id: rule.id,
      type: rule.type,
      title: rule.title,
      message:
        typeof rule.message === "function"
          ? rule.message(...args)
          : rule.message,
    }));

    // Only show nudges not dismissed this session, limit to 3
    const visible = fired
      .filter((n) => !dismissedIds.includes(n.id))
      .slice(0, 3);

    setActiveNudges(visible);
  }, [currentUser, dismissedIds]);

  useEffect(() => {
    evaluateNudges();
  }, [evaluateNudges]);

  const dismissNudge = useCallback((id) => {
    setDismissedIds((prev) => {
      const next = [...prev, id];
      try {
        sessionStorage.setItem("dismissedNudges", JSON.stringify(next));
      } catch {}
      return next;
    });
    setActiveNudges((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    const ids = activeNudges.map((n) => n.id);
    setDismissedIds((prev) => {
      const next = [...prev, ...ids];
      try {
        sessionStorage.setItem("dismissedNudges", JSON.stringify(next));
      } catch {}
      return next;
    });
    setActiveNudges([]);
  }, [activeNudges]);

  return (
    <NudgeContext.Provider value={{ activeNudges, dismissNudge, dismissAll }}>
      {children}
    </NudgeContext.Provider>
  );
};

export const useNudge = () => useContext(NudgeContext);
