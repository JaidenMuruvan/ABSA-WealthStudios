import { useState, useCallback } from "react";
import "./SimulationLab.css";

const ACCENT = "#1a7a1e";

function displayNum(val) {
  const n = Number(val) || 0;
  if (n === 0) return "";
  return n.toLocaleString("en-ZA").replace(/,/g, "\u00A0");
}

function parseNum(str) {
  return Number(String(str).replace(/[\s\u00A0,]/g, "")) || 0;
}

function StudioInput({
  label,
  value,
  onChange,
  step = 1000,
  prefix,
  suffix,
  placeholder = "0",
  min = 0,
}) {
  const [focused, setFocused] = useState(false);
  const raw = Number(value) || 0;

  return (
    <div className="studio-field">
      <label className="studio-field-label">{label}</label>
      <div className="studio-input-wrap">
        {prefix && <span className="studio-input-prefix">{prefix}</span>}
        <input
          type="text"
          inputMode="numeric"
          className="studio-input"
          value={focused ? (raw > 0 ? String(raw) : "") : displayNum(raw)}
          placeholder={placeholder}
          onFocus={(e) => {
            setFocused(true);
            e.target.value = raw > 0 ? String(raw) : "";
          }}
          onBlur={(e) => {
            setFocused(false);
            onChange(Math.max(min, parseNum(e.target.value)));
          }}
          onChange={(e) => {
            const d = e.target.value.replace(/[^\d]/g, "");
            onChange(Math.max(min, Number(d) || 0));
          }}
        />
        {suffix && <span className="studio-input-suffix">{suffix}</span>}
        <div className="studio-steppers">
          <button
            type="button"
            className="studio-step-btn"
            onClick={() => onChange(Math.max(min, raw + step))}
            tabIndex={-1}
          >
            +
          </button>
          <button
            type="button"
            className="studio-step-btn"
            onClick={() => onChange(Math.max(min, raw - step))}
            tabIndex={-1}
          >
            −
          </button>
        </div>
      </div>
    </div>
  );
}

// FORMAT HELPERS
const fmtZAR = (n) =>
  new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(n || 0);

function RentVsBuyStudio() {
  const [rent, setRent] = useState(12000);
  const [propertyPrice, setPropertyPrice] = useState(1500000);
  const [depositPct, setDepositPct] = useState(10);
  const [interestRate, setInterestRate] = useState(11.75);
  const [propertyGrowth, setPropertyGrowth] = useState(6);
  const [investReturn, setInvestReturn] = useState(9);
  const [rentGrowth, setRentGrowth] = useState(7);
  const [showMethodology, setShowMethodology] = useState(false);
  const [runKey, setRunKey] = useState(0);

  // CALCULATIONS

  const YEARS = 5;
  const deposit = propertyPrice * (depositPct / 100);
  const loan = propertyPrice - deposit;
  const monthlyRate = interestRate / 100 / 12;
  const months = YEARS * 12;

  // Bond repayment (standard annuity formula)
  const monthlyBond =
    monthlyRate > 0
      ? (loan * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -240))
      : loan / 240;

  const totalBondPaid = monthlyBond * months + deposit;
  const totalInterestPaid = monthlyBond * 240 - loan; // over full 20yr life

  // Buying path: property value, equity built, transfer duty
  // Transfer duty 2025 SA: 0% up to R1.1m, 3% on R1.1m–R1.5125m, 6% up to R2.1725m, 8% up to R2.8725m, 11% up to R30m
  const calcTransferDuty = (price) => {
    if (price <= 1100000) return 0;
    if (price <= 1512500) return (price - 1100000) * 0.03;
    if (price <= 2117500) return 12375 + (price - 1512500) * 0.06;
    if (price <= 2722500) return 48675 + (price - 2117500) * 0.08;
    return 97075 + (price - 2722500) * 0.11;
  };
  const transferDuty = calcTransferDuty(propertyPrice);
  const bondRegFee = Math.round(loan * 0.0044 + 2000); // approx bond registration

  // Property value compounds each year
  const futurePropertyValue =
    propertyPrice * Math.pow(1 + propertyGrowth / 100, YEARS);

  // Principal paid off over YEARS months (amortisation)
  let remainingBalance = loan;
  for (let m = 0; m < months; m++) {
    const interest = remainingBalance * monthlyRate;
    const principal = monthlyBond - interest;
    remainingBalance -= principal;
  }
  remainingBalance = Math.max(0, remainingBalance);

  const equityBuilt = futurePropertyValue - remainingBalance;
  const buyingCosts = transferDuty + bondRegFee;
  const netBuyWealth = equityBuilt - buyingCosts;

  // Renting path: invest deposit + difference between bond and rent
  // Rent grows each year; bond is fixed
  let investPortfolio = deposit; // investing the deposit instead
  const monthlyInvestReturn = investReturn / 100 / 12;
  let currentRent = rent;

  for (let y = 0; y < YEARS; y++) {
    const monthlyDiff = Math.max(0, monthlyBond - currentRent);
    for (let m = 0; m < 12; m++) {
      investPortfolio =
        investPortfolio * (1 + monthlyInvestReturn) + monthlyDiff;
    }
    currentRent = currentRent * (1 + rentGrowth / 100);
  }

  const totalRentPaid = Array.from(
    { length: YEARS },
    (_, y) => rent * Math.pow(1 + rentGrowth / 100, y) * 12,
  ).reduce((a, b) => a + b, 0);

  const netRentWealth = investPortfolio;
  const wealthGap = Math.abs(netBuyWealth - netRentWealth);
  const buyIsBetter = netBuyWealth >= netRentWealth;

  const maxWealth = Math.max(netBuyWealth, netRentWealth, 1);
  const buyPct = Math.max(10, (netBuyWealth / maxWealth) * 100);
  const rentPct = Math.max(10, (netRentWealth / maxWealth) * 100);

  // Year-by-year snapshots
  const yearSnapshots = Array.from({ length: YEARS }, (_, i) => {
    const yr = i + 1;
    const propVal = propertyPrice * Math.pow(1 + propertyGrowth / 100, yr);
    let bal = loan;
    for (let m = 0; m < yr * 12; m++) {
      const int = bal * monthlyRate;
      const pri = monthlyBond - int;
      bal -= pri;
    }
    const buyEq = propVal - Math.max(0, bal);

    let rentPortfolio = deposit;
    let r = rent;
    for (let y = 0; y < yr; y++) {
      const diff = Math.max(0, monthlyBond - r);
      for (let m = 0; m < 12; m++) {
        rentPortfolio = rentPortfolio * (1 + monthlyInvestReturn) + diff;
      }
      r = r * (1 + rentGrowth / 100);
    }

    return { yr, buyEq, rentPortfolio };
  });

  const maxYearVal = Math.max(
    ...yearSnapshots.map((s) => Math.max(s.buyEq, s.rentPortfolio)),
    1,
  );

  // VERDICT

  let verdict = "";
  if (wealthGap < 100000) {
    verdict =
      "Both paths generate similar wealth over 5 years under these assumptions. Your decision should hinge on lifestyle priorities and long-term plans rather than short-term returns.";
  } else if (buyIsBetter) {
    verdict = `Buying builds ${fmtZAR(wealthGap)} more in net wealth over 5 years in this scenario. Property growth and principal paydown outpace what the invested difference would return. If you have the deposit and income stability, the property case is strong.`;
  } else {
    verdict = `Renting and investing the difference generates ${fmtZAR(wealthGap)} more in net wealth over 5 years. The upfront costs of buying (transfer duty, bond registration) and the locked-up deposit drag on early returns. This scenario favours patience.`;
  }

  return (
    <div className="studio-page" style={{ "--studio-accent": ACCENT }}>
      {/* HEADER */}
      <div className="studio-header">
        <div className="studio-header-left">
          <div className="studio-eyebrow">Property Studio</div>
          <h1>Rent vs Buy</h1>
          <p>
            Model the true wealth impact of buying vs renting over a 5-year
            horizon, factoring in transfer duty, bond amortisation, and
            investment compounding.
          </p>
        </div>
        <button
          className="studio-run-btn"
          onClick={() => setRunKey((k) => k + 1)}
        >
          <span>▶</span> Run Simulation
        </button>
      </div>

      <div className="studio-body">
        {/* INPUT PANEL */}
        <div className="studio-inputs-panel">
          <div className="inputs-panel-title">Inputs</div>

          <div className="input-section-label">Property</div>
          <StudioInput
            label="Property Price"
            value={propertyPrice}
            onChange={setPropertyPrice}
            step={50000}
            prefix="R"
          />
          <StudioInput
            label="Deposit %"
            value={depositPct}
            onChange={setDepositPct}
            step={1}
            suffix="%"
            min={5}
          />
          <StudioInput
            label="Bond Interest Rate (Prime = 11.75%)"
            value={interestRate}
            onChange={setInterestRate}
            step={0.25}
            suffix="%"
          />
          <StudioInput
            label="Annual Property Growth"
            value={propertyGrowth}
            onChange={setPropertyGrowth}
            step={0.5}
            suffix="%"
          />

          <div className="input-section-label">Renting</div>
          <StudioInput
            label="Current Monthly Rent"
            value={rent}
            onChange={setRent}
            step={500}
            prefix="R"
          />
          <StudioInput
            label="Annual Rent Escalation"
            value={rentGrowth}
            onChange={setRentGrowth}
            step={0.5}
            suffix="%"
          />
          <StudioInput
            label="Investment Return (if renting)"
            value={investReturn}
            onChange={setInvestReturn}
            step={0.5}
            suffix="%"
          />
        </div>

        {/* OUTPUT PANEL */}
        <div className="studio-outputs-panel" key={runKey}>
          <div className="outputs-panel-title">Results</div>

          {/* Key Metrics */}
          <div>
            <div className="output-section-title">Key Figures</div>
            <div className="key-metrics">
              <div className="key-metric">
                <span className="km-label">Monthly Bond</span>
                <span className="km-value">{fmtZAR(monthlyBond)}</span>
                <span className="km-sub">vs rent {fmtZAR(rent)}/mo</span>
              </div>
              <div className="key-metric">
                <span className="km-label">Transfer Duty</span>
                <span className="km-value negative">
                  {fmtZAR(transferDuty)}
                </span>
                <span className="km-sub">+ reg {fmtZAR(bondRegFee)}</span>
              </div>
              <div className="key-metric">
                <span className="km-label">Property in 5yr</span>
                <span className="km-value positive">
                  {fmtZAR(futurePropertyValue)}
                </span>
                <span className="km-sub">at {propertyGrowth}% p.a.</span>
              </div>
            </div>
          </div>

          <hr className="output-divider" />

          {/* 5-Year Wealth Comparison */}
          <div>
            <div className="output-section-title">
              5-Year Net Wealth Comparison
            </div>
            <div className="comp-bar-row result-reveal">
              <span className="comp-bar-label">Buying</span>
              <div className="comp-bar-track">
                <div
                  className="comp-bar-fill"
                  style={{ width: `${buyPct}%`, background: ACCENT }}
                />
              </div>
              <span className="comp-bar-amount">{fmtZAR(netBuyWealth)}</span>
            </div>
            <div className="comp-bar-row result-reveal">
              <span className="comp-bar-label">Renting</span>
              <div className="comp-bar-track">
                <div
                  className="comp-bar-fill"
                  style={{ width: `${rentPct}%`, background: "#e81313" }}
                />
              </div>
              <span className="comp-bar-amount">{fmtZAR(netRentWealth)}</span>
            </div>
          </div>

          <hr className="output-divider" />

          {/* Year-by-year */}
          <div>
            <div className="output-section-title">
              Year-by-Year Wealth Build
            </div>
            {yearSnapshots.map((s) => (
              <div className="projection-year-row result-reveal" key={s.yr}>
                <span className="proj-year">Y{s.yr}</span>
                <div className="proj-bar-wrap">
                  <span className="proj-bar-mini-label">Buy equity</span>
                  <div className="proj-bar-track">
                    <div
                      className="proj-bar-fill"
                      style={{
                        width: `${(s.buyEq / maxYearVal) * 100}%`,
                        background: ACCENT,
                      }}
                    />
                  </div>
                </div>
                <div className="proj-bar-wrap">
                  <span className="proj-bar-mini-label">Rent+invest</span>
                  <div className="proj-bar-track">
                    <div
                      className="proj-bar-fill"
                      style={{
                        width: `${(s.rentPortfolio / maxYearVal) * 100}%`,
                        background: "#e81313",
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <hr className="output-divider" />

          {/* Verdict */}
          <div className="verdict-box result-reveal">
            <span className="verdict-label">Studio Verdict</span>
            <p className="verdict-text">{verdict}</p>
          </div>

          {/* Educational insight */}
          <div className="edu-box">
            <strong>What this model includes:</strong> Transfer duty (2025 SARS
            table), bond registration fees, full 20-year amortisation schedule
            (measuring equity after 5 years), compound investment of deposit +
            monthly difference, and annual rent escalation. It excludes levies,
            rates, maintenance, and rental yield - factors that typically favour
            buying further.
          </div>
          {/* Methodology */}
          <div>
            <button
              className="methodology-toggle"
              onClick={() => setShowMethodology((v) => !v)}
            >
              <span>Methodology & Assumptions</span>
              <span>{showMethodology ? "▲" : "▼"}</span>
            </button>
            {showMethodology && (
              <div className="methodology-body">
                <p>
                  <strong>Bond repayment</strong> uses the standard annuity
                  formula over 20 years (240 months). Equity after 5 years is
                  calculated via month-by-month amortisation of the remaining
                  balance, applied against the compounded property value.
                </p>
                <p>
                  <strong>Renting scenario</strong> invests the full deposit
                  upfront plus the monthly surplus (bond repayment minus rent)
                  at the specified return rate. Rent increases each year at the
                  escalation rate, reducing the monthly investable surplus over
                  time.
                </p>
                <p>
                  <strong>Transfer duty</strong> uses the 2025/26 SARS brackets.
                  Bond registration is estimated at 0.44% of loan + R2 000
                  (attorney fees approximation). Both are deducted from the
                  buying path's net wealth.
                </p>
                <p>
                  <strong>Limitations:</strong> Excludes rental income
                  potential, levies, rates, maintenance (typically 1–1.5% of
                  property value p.a.), insurance, and capital gains tax on
                  investment returns.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default RentVsBuyStudio;
