import "../styles/global.css";
import "./MoneySnapShot.css";
import { useUser } from "../context/UserContext";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import GlossaryTooltip from "../components/Tooltip";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

// SARS 2025 / 2026 TAX BRACKETS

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

const calcAnnualTax = (annualGross) => {
  if (annualGross <= 0) return 0;
  const bracket = SARS_BRACKETS.find(
    (b) => annualGross >= b.min && annualGross <= b.max,
  );
  if (!bracket) return 0;
  const tax =
    bracket.base + (annualGross - bracket.min) * bracket.rate - PRIMARY_REBATE;
  return Math.max(tax, 0);
};

// EXPENSE CATEGORIES

const EXPENSE_CATEGORIES = [
  {
    id: "housing",
    label: "Housing",
    fields: [
      { key: "rent", label: "Rent / Bond", step: 500 },
      { key: "rates", label: "Rates & Levies", step: 100 },
      { key: "utilities", label: "Utilities", step: 100 },
    ],
  },
  {
    id: "mobility",
    label: "Mobility",
    fields: [
      { key: "transport", label: "Transport / Fuel", step: 100 },
      { key: "insurance_car", label: "Car Insurance", step: 50 },
    ],
  },
  {
    id: "lifestyle",
    label: "Lifestyle",
    fields: [
      { key: "food", label: "Groceries", step: 100 },
      { key: "dining", label: "Dining & Coffee", step: 50 },
      { key: "subscriptions", label: "Subscriptions", step: 50 },
      { key: "personal", label: "Personal Care", step: 50 },
    ],
  },
  {
    id: "debt",
    label: "Debt",
    fields: [
      { key: "loan", label: "Loan Repayments", step: 100 },
      { key: "credit_card", label: "Credit Card", step: 100 },
      { key: "medical_aid", label: "Medical Aid", step: 50 },
    ],
  },
];

const CATEGORY_COLORS = {
  housing: "#e81313",
  mobility: "#ff8000",
  lifestyle: "#ffd11a",
  debt: "#3838ba",
  Savings: "#00b300",
  Deficit: "#990000",
};

// HELPERS

const formatZAR = (amount) =>
  new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const displayNumber = (val) => {
  const num = Number(val);
  if (!num || num === 0) return "";
  return num.toLocaleString("en-ZA").replace(/,/g, "\u00A0");
};

const parseDisplayNumber = (str) =>
  Number(String(str).replace(/[\s\u00A0,]/g, "")) || 0;

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

const formatDate = () => {
  return new Date().toLocaleDateString("en-ZA", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// FORMATTED MONEY INPUT

function MoneyInput({
  value,
  onChange,
  step = 100,
  placeholder = "0",
  dark = false,
}) {
  const [focused, setFocused] = useState(false);
  const raw = Number(value) || 0;

  const handleFocus = (e) => {
    setFocused(true);
    e.target.value = raw > 0 ? String(raw) : "";
  };

  const handleBlur = (e) => {
    setFocused(false);
    onChange(parseDisplayNumber(e.target.value));
  };

  const handleChange = (e) => {
    const digits = e.target.value.replace(/[^\d]/g, "");
    onChange(Number(digits) || 0);
  };

  const stepVal = (dir) => onChange(Math.max(0, raw + dir * step));

  return (
    <div className={`money-input-wrapper${dark ? " dark" : ""}`}>
      <span className="money-prefix">R</span>
      <input
        type="text"
        inputMode="numeric"
        className="money-input"
        value={focused ? (raw > 0 ? String(raw) : "") : displayNumber(raw)}
        placeholder={placeholder}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChange={handleChange}
      />
      <div className="money-steppers">
        <button
          type="button"
          className="stepper-btn"
          onClick={() => stepVal(1)}
          tabIndex={-1}
        >
          +
        </button>
        <button
          type="button"
          className="stepper-btn"
          onClick={() => stepVal(-1)}
          tabIndex={-1}
        >
          −
        </button>
      </div>
    </div>
  );
}

// MAIN DASHBOARD COMPONENT

function MoneySnapShot() {
  const { currentUser, updateUserFinance, setCurrentUser } = useUser();
  const navigate = useNavigate();
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const avatarRef = useRef(null);

  // Close avatar menu on outside click
  useEffect(() => {
    if (!showAvatarMenu) return;
    const handler = (e) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target))
        setShowAvatarMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showAvatarMenu]);

  const handleSignOut = () => {
    localStorage.removeItem("currentUser");
    setCurrentUser(null);
    navigate("/");
  };

  if (!currentUser) return <p>Loading...</p>;

  const finance = currentUser.finance || {};
  const grossMonthly = Number(finance.monthlyIncome) || 0;
  const grossAnnual = grossMonthly * 12;

  const annualTax = calcAnnualTax(grossAnnual);
  const monthlyTax = annualTax / 12;
  const effectiveRate = grossAnnual > 0 ? (annualTax / grossAnnual) * 100 : 0;
  const netMonthly = grossMonthly - monthlyTax;

  const expenses = finance.expenses || {};

  const categoryTotals = EXPENSE_CATEGORIES.map((cat) => ({
    ...cat,
    total: cat.fields.reduce((s, f) => s + (Number(expenses[f.key]) || 0), 0),
  }));

  const totalExpenses = categoryTotals.reduce((s, c) => s + c.total, 0);
  const monthlySurplus = netMonthly - totalExpenses;
  const savingsRate = netMonthly > 0 ? (monthlySurplus / netMonthly) * 100 : 0;
  const debtTotal = categoryTotals.find((c) => c.id === "debt")?.total || 0;
  const dtiRatio = grossMonthly > 0 ? (debtTotal / grossMonthly) * 100 : 0;

  const pieData = [];
  categoryTotals.forEach((cat) => {
    if (cat.total > 0)
      pieData.push({ name: cat.label, value: cat.total, id: cat.id });
  });
  if (monthlySurplus > 0)
    pieData.push({ name: "Savings", value: monthlySurplus, id: "Savings" });
  if (monthlySurplus < 0)
    pieData.push({
      name: "Deficit",
      value: Math.abs(monthlySurplus),
      id: "Deficit",
    });

  const emergencyTarget = Number(finance.goals?.emergencyFundTarget) || 0;
  const depositTarget = Number(finance.goals?.propertyDepositTarget) || 0;
  const currentBalance = Number(finance.savings?.currentBalance) || 0;
  const emergencyPct =
    emergencyTarget > 0
      ? Math.min((currentBalance / emergencyTarget) * 100, 100)
      : 0;

  let savingsScore =
    monthlySurplus <= 0 ? 0 : savingsRate >= 20 ? 50 : (savingsRate / 20) * 50;
  let emergencyScore = (emergencyPct / 100) * 30;
  let spendingScore =
    monthlySurplus < 0 ? 0 : savingsRate >= 20 ? 20 : (savingsRate / 20) * 20;
  const healthScore = Math.min(
    Math.max(savingsScore + emergencyScore + spendingScore, 0),
    100,
  );

  const getHealthColor = () => {
    if (healthScore < 30) return "#cc0000";
    if (healthScore < 55) return "#ff9900";
    return "#00b300";
  };

  const lifestylePct =
    netMonthly > 0
      ? ((categoryTotals.find((c) => c.id === "lifestyle")?.total || 0) /
          netMonthly) *
        100
      : 0;
  const housingPct =
    netMonthly > 0
      ? ((categoryTotals.find((c) => c.id === "housing")?.total || 0) /
          netMonthly) *
        100
      : 0;

  const generateInsights = () => {
    const ins = [];
    if (grossMonthly > 0) {
      if (savingsRate >= 20)
        ins.push({
          type: "success",
          text: `You're saving ${savingsRate.toFixed(1)}% of take-home - above the 20% benchmark. Strong discipline.`,
        });
      else if (savingsRate >= 10)
        ins.push({
          type: "warning",
          text: `Your savings rate is ${savingsRate.toFixed(1)}%. The 20% rule of thumb suggests room to grow - consider automating a top-up.`,
        });
      else if (savingsRate > 0)
        ins.push({
          type: "danger",
          text: `You're saving only ${savingsRate.toFixed(1)}% of take-home. Aim for at least 10% before taking on new goals.`,
        });
      else
        ins.push({
          type: "danger",
          text: "Your expenses exceed your take-home. Review non-essential spending before commiting to any savings goals.",
        });
    }
    if (housingPct > 35)
      ins.push({
        type: "warning",
        text: `Housing is ${housingPct.toFixed(0)}% of take-home - above the 30% ceiling. This limits your saving and investing capacity.`,
      });
    else if (housingPct > 0)
      ins.push({
        type: "info",
        text: `Housing is ${housingPct.toFixed(0)}% of take-home - within the healthy 30% range.`,
      });
    if (lifestylePct > 30)
      ins.push({
        type: "warning",
        text: `Lifestyle spending is ${lifestylePct.toFixed(0)}% of take-home. Under 25% is typical for your income band — small cuts compound quickly.`,
      });
    else if (lifestylePct > 0)
      ins.push({
        type: "info",
        text: `You're allocating ${lifestylePct.toFixed(0)}% to lifestyle — typical for your income band.`,
      });
    if (dtiRatio > 35)
      ins.push({
        type: "danger",
        text: `Debt-to-income is ${dtiRatio.toFixed(0)}%. Lenders prefer under 35% — this may limit your bond and credit eligibility.`,
      });
    else if (dtiRatio > 0)
      ins.push({
        type: "success",
        text: `Debt-to-income is ${dtiRatio.toFixed(0)}% — within an acceptable range for credit applications.`,
      });
    if (effectiveRate > 0)
      ins.push({
        type: "info",
        text: `SARS puts your effective rate at ${effectiveRate.toFixed(1)}%, costing ${formatZAR(monthlyTax)}/month. A tax-free savings account (TFSA) can help reclaim some of this.`,
      });
    return ins;
  };

  const insights = generateInsights();

  const handleIncome = (v) =>
    updateUserFinance({ ...finance, monthlyIncome: v });
  const handleExpense = (key, v) =>
    updateUserFinance({
      ...finance,
      expenses: { ...(finance.expenses || {}), [key]: v },
    });
  const handleGoal = (key, v) =>
    updateUserFinance({
      ...finance,
      goals: { ...(finance.goals || {}), [key]: v },
    });
  const handleSavings = (key, v) =>
    updateUserFinance({
      ...finance,
      savings: { ...(finance.savings || {}), [key]: v },
    });

  let healthTagClass = "tag-success",
    healthLabel = "On Track";
  if (monthlySurplus < 0) {
    healthTagClass = "tag-danger";
    healthLabel = "Overextended";
  } else if (savingsRate < 10) {
    healthTagClass = "tag-warning";
    healthLabel = "At Risk";
  }

  const initials =
    `${currentUser.firstName?.[0] || ""}${currentUser.lastName?.[0] || ""}`.toUpperCase();

  const isFirstVisit =
    !finance.monthlyIncome && Object.keys(expenses).length === 0;

  return (
    <div className="snapshot-page">
      {/* Welcome Banner */}
      <div className="welcome-banner page-animate-banner">
        <div className="welcome-banner-left">
          <p className="welcome-date">{formatDate()}</p>
          <h1 className="welcome-heading">
            {getGreeting()},
            <span className="welcome-name"> {currentUser.firstName}</span>.
          </h1>
          {isFirstVisit ? (
            <p className="welcome-sub">
              Welcome to your financial dashboard. Start by entering your income
              and expenses below.
            </p>
          ) : (
            <p className="welcome-sub">
              Here's your financial snapshot for this month.
            </p>
          )}
        </div>
        <div className="welcome-banner-right">
          <div className="health-pill">
            <span className="health-pill-label">Financial Health</span>
            <span className={`health-pill-tag ${healthTagClass}`}>
              {healthLabel}
            </span>
          </div>
          {/* Avatar with sign-out dropdown */}
          <div className="avatar-wrap" ref={avatarRef}>
            <div
              className="user-avatar"
              title={`${currentUser.firstName} ${currentUser.lastName}`}
              onClick={() => setShowAvatarMenu((v) => !v)}
              role="button"
              aria-label="Account menu"
              aria-expanded={showAvatarMenu}
              tabIndex={0}
              onKeyDown={(e) =>
                e.key === "Enter" && setShowAvatarMenu((v) => !v)
              }
            >
              {initials}
            </div>
            {showAvatarMenu && (
              <div className="avatar-menu">
                <div className="avatar-menu-user">
                  <span className="avatar-menu-name">
                    {currentUser.firstName} {currentUser.lastName}
                  </span>
                  <span className="avatar-menu-email">{currentUser.email}</span>
                </div>
                <div className="avatar-menu-divider" />
                <button className="avatar-menu-signout" onClick={handleSignOut}>
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* QUICK STATS */}
      <div className="quick-stats-row page-animate-stats">
        {[
          { label: "Take-Home Pay", value: formatZAR(netMonthly), cls: "" },
          { label: "Total Expenses", value: formatZAR(totalExpenses), cls: "" },
          {
            label: "Disposable Income",
            value: formatZAR(monthlySurplus),
            cls: monthlySurplus < 0 ? "value-danger" : "value-success",
            tooltip:
              "What remains after all expenses are subtracted from take-home pay. This is your capacity to save and invest each month",
          },
          {
            label: "Savings Rate",
            value: `${savingsRate.toFixed(1)}%`,
            cls:
              savingsRate < 10
                ? "value-danger"
                : savingsRate < 20
                  ? "value-warning"
                  : "value-success",
            tooltip:
              "The percentage of you take-home pay that is not spent on expenses. The widely cited bencmark is 20%, anything above this builds wealth rapidly.",
          },
          {
            label: "Debt-to-income",
            value: `${dtiRatio.toFixed(1)}%`,
            cls:
              dtiRatio > 35
                ? "value-danger"
                : dtiRatio > 20
                  ? "value-warning"
                  : "value-success",
            tooltip:
              "Your total monthly repayments divided by gross income. Banks use this to determine bond eligibility - most lenders cap approaval at 35%.",
          },
          {
            label: "Effective Tax Rate",
            value: `${effectiveRate.toFixed(1)}%`,
            cls: "",
            tooltip:
              "The actual percentage of your gross income paid in tax, after applying the SARS primary rebate. This is lower than your marginal rate.",
          },
        ].map((s) => (
          <div className="quick-stat" key={s.label}>
            <span className="qs-label">{s.label}</span>
            <span className={`qs-value mono ${s.cls}`}>{s.value}</span>
          </div>
        ))}
      </div>

      {/* MAIN GRID */}
      <div className="snapshot-grid page-animate-grid">
        {/* INCOME CARD */}
        <div className="snap-card card-income">
          <div className="card-header">
            <span className="card-label">Income</span>
            <span className="card-badge-dark">SARS 2025/26</span>
          </div>

          <div className="field-group">
            <label className="field-label">Gross Monthly Income</label>
            <MoneyInput
              value={finance.monthlyIncome || 0}
              onChange={handleIncome}
              step={500}
              placeholder="35 000"
              dark
            ></MoneyInput>
          </div>
          <div className="income-breakdown">
            <div className="income-row">
              <span className="income-row-label">Annual Gross</span>
              <span className="income-row-value mono">
                {formatZAR(grossAnnual)}
              </span>
            </div>

            <div className="income-row">
              <span className="income-row-label">Annual Tax</span>
              <span className="income-row-value mono value-danger">
                -{formatZAR(annualTax)}
              </span>
            </div>

            <div className="income-row">
              <span className="income-row-label">Primary Rebate</span>
              <span className="income-row-value mono value-success">
                +{formatZAR(PRIMARY_REBATE)}
              </span>
            </div>

            <div className="income-divider" />
            <div className="income-row">
              <span className="income-row-label">Monthly Tax</span>
              <span className="income-row-value mono value-danger">
                -{formatZAR(monthlyTax)}
              </span>
            </div>
            <div className="income-row income-net">
              <span className="income-row-label">Take-Home Pay</span>
              <span className="income-row-value mono income-highlight">
                {formatZAR(netMonthly)}
              </span>
            </div>

            <div className="income-rate-pill">
              Effective rate: <strong>{effectiveRate.toFixed(1)}%</strong>
            </div>
          </div>
        </div>

        {/* EXPENSES CARD*/}
        <div className="snap-card card-expenses">
          <div className="card-header">
            <span className="card-label">Expenses</span>
            <span className="card-badge">{formatZAR(totalExpenses)}</span>
          </div>

          {EXPENSE_CATEGORIES.map((cat) => {
            const catTotal =
              categoryTotals.find((c) => c.id === cat.id)?.total || 0;
            const isOpen = expandedCategory === cat.id;
            const pct = netMonthly > 0 ? (catTotal / netMonthly) * 100 : 0;
            return (
              <div key={cat.id} className="expense-category">
                <button
                  className={`category-header${isOpen ? " open" : ""}`}
                  onClick={() => setExpandedCategory(isOpen ? null : cat.id)}
                >
                  <div
                    className="category-dot"
                    style={{ background: CATEGORY_COLORS[cat.id] }}
                  />
                  <span className="category-name">{cat.label}</span>
                  <span className="category-pct">{pct.toFixed(0)}%</span>
                  <span className="category-total mono">
                    {formatZAR(catTotal)}
                  </span>
                  <span className="category-chevron">{isOpen ? "▲" : "▼"}</span>
                </button>
                {isOpen && (
                  <div className="category-fields">
                    {cat.fields.map((f) => (
                      <div key={f.key} className="field-group-inline">
                        <label className="field-label-sm">{f.label}</label>
                        <MoneyInput
                          value={expenses[f.key] || 0}
                          onChange={(v) => handleExpense(f.key, v)}
                          step={f.step}
                          placeholder="0"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <div className="expense-total">
            <span>Total Monthly Expenses</span>
            <span className="mono">{formatZAR(totalExpenses)}</span>
          </div>
        </div>

        {/* SAVINGS & GOALS CARD */}
        <div className="snap-card">
          <div className="card-header">
            <span className="card-label">Savings & Goals</span>
          </div>
          <div className="field-group">
            <label className="field-label">Current Savings Balance</label>
            <MoneyInput
              value={finance.savings?.currentBalance || 0}
              onChange={(v) => handleSavings("currentBalance", v)}
              step={500}
              placeholder="0"
            />
          </div>
          <div className="savings-metric">
            <span className="savings-metric-label">Monthly Surplus</span>
            <span
              className={`savings-metric-value mono ${monthlySurplus < 0 ? "value-danger" : "value-success"}`}
            >
              {formatZAR(monthlySurplus)}
            </span>
          </div>

          <div className="savings-rate-track">
            <div className="savings-rate-header">
              <span className="field-label">Savings Rate</span>
              <span className="mono savings-rate-pct">
                {savingsRate.toFixed(1)}%
              </span>
            </div>

            <div className="track-bar">
              <div
                className="track-fill"
                style={{
                  width: `${Math.max(0, Math.min(savingsRate, 100))}%`,
                  background:
                    savingsRate < 10
                      ? "#cc0000"
                      : savingsRate < 20
                        ? "#ff9900"
                        : "#00b300",
                }}
              />
            </div>
            <p className="savings-insight-label">
              {savingsRate >= 20
                ? "Above the 20% benchmark - excellent discipline"
                : savingsRate >= 10
                  ? "Between 10-20% - good, but there's room to grow"
                  : "Below 10% - consider reviewing expenses to free up more savings potential"}
            </p>
          </div>
          <div className="goals-divider" />
          <div className="field-group">
            <label className="field-label">Emergency Fund Target</label>
            <MoneyInput
              value={finance.goals?.emergencyFundTarget || 0}
              onChange={(v) => handleGoal("emergencyFundTarget", v)}
              step={1000}
              placeholder="0"
            />
          </div>
          <div className="fund-progress-row">
            <span className="mono fund-amount">
              {formatZAR(currentBalance)}
            </span>
            <span className="fund-separator">of</span>
            <span className="mono fund-target">
              {formatZAR(emergencyTarget)}
            </span>
          </div>
          <div className="track-bar large">
            <div
              className="track-fill"
              style={{
                width: `${emergencyPct}%`,
                background:
                  emergencyPct < 30
                    ? "#cc0000"
                    : emergencyPct < 70
                      ? "#ff9900"
                      : "#00b300",
              }}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Property Deposit Target</label>
            <MoneyInput
              value={finance.goals?.propertyDepositTarget || 0}
              onChange={(v) => handleGoal("propertyDepositTarget", v)}
              step={5000}
              placeholder="0"
            />
          </div>
          {depositTarget > 0 && (
            <>
              <div className="fund-progress-row">
                <span className="mono fund-amount">
                  {formatZAR(currentBalance)}
                </span>
                <span className="fund-separator"> of</span>
                <span className="mono fund-target">
                  {formatZAR(depositTarget)}
                </span>
              </div>
              <div className="track-bar large">
                <div
                  className="track-fill"
                  style={{
                    width: `${Math.min((currentBalance / depositTarget) * 100, 100)}%`,
                    background: "#3838ba",
                  }}
                />
              </div>
            </>
          )}
        </div>

        {/* DISTRIBUTION CHART */}
        <div className="snap-card span-full">
          <div className="card-header">
            <span className="card-label">Net Income Distribution</span>
          </div>

          {pieData.length === 0 || netMonthly <= 0 ? (
            <div className="empty-chart">
              <p>Enter your income and expenses to see the breakdown.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={105}
                  innerRadius={55}
                  dataKey="value"
                  paddingAngle={2}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {pieData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={CATEGORY_COLORS[entry.id] || "#888"}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatZAR(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* FINANCIAL HEALTH SCORE*/}
        <div className="snap-card">
          <div className="card-header">
            <span className="card-label">Financial Health Score</span>
          </div>

          <div className="health-score-display">
            <span
              className="health-score-number mono"
              style={{ color: getHealthColor() }}
            >
              {healthScore.toFixed(0)}
            </span>
            <span className="health-score-denom">/100</span>
          </div>

          <div className="track-bar large">
            <div
              className="track-fill"
              style={{
                width: `${healthScore}%`,
                background: getHealthColor(),
              }}
            />
          </div>

          <div className="health-breakdown">
            <div className="hb-row">
              <span className="hb-label">Savings rate</span>
              <span className="hb-value mono">
                {savingsScore.toFixed(0)}
                <span className="hb-max">/50</span>
              </span>
            </div>
            <div className="hb-row">
              <span className="hb-label">Emergency fund</span>
              <span className="hb-value mono">
                {emergencyScore.toFixed(0)}
                <span className="hb-max">/30</span>
              </span>
            </div>
            <div className="hb-row">
              <span className="hb-label">Spending discipline</span>
              <span className="hb-value mono">
                {spendingScore.toFixed(0)}
                <span className="hb-max">/20</span>
              </span>
            </div>
          </div>
        </div>

        {/* SMART INSIGHTS */}
        <div className="snap-card span-two insights-card">
          <div className="card-header">
            <span className="card-label">Smart Insights</span>
          </div>
          {insights.length === 0 ? (
            <p className="empty-insights">
              Enter your financial data above to receive personalised insights.
            </p>
          ) : (
            <div className="insights-list">
              {insights.map((ins, i) => (
                <div key={i} className={`insight-item insight-${ins.type}`}>
                  <span className="insight-dot" />
                  <p className="insight-text">{ins.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MoneySnapShot;
