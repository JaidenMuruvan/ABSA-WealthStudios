import { useState } from "react";
import "./SimulationLab.css";

const ACCENT = "#0077b6";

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
          placeholder="0"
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

const fmtZAR = (n) =>
  new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(n || 0);

function CarVsInvestStudio() {
  const [carPrice, setCarPrice] = useState(350000);
  const [depositPct, setDepositPct] = useState(10);
  const [interestRate, setInterestRate] = useState(12.5);
  const [loanTerm, setLoanTerm] = useState(60);
  const [investReturn, setInvestReturn] = useState(10);
  const [monthlyIncome, setMonthlyIncome] = useState(60000);
  const [depreciation, setDepreciation] = useState(15);
  const [showMethodology, setShowMethodology] = useState(false);
  const [runKey, setRunKey] = useState(0);

  const YEARS = 5;
  const deposit = carPrice * (depositPct / 100);
  const loan = carPrice - deposit;
  const monthlyRate = interestRate / 100 / 12;

  // Monthly instalment
  const monthlyPayment =
    monthlyRate > 0
      ? (loan * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -loanTerm))
      : loan / loanTerm;

  const totalFinanceCost = deposit + monthlyPayment * loanTerm;
  const totalInterest = monthlyPayment * loanTerm - loan;

  // Car value depreciates (compound)
  const carValueIn5yr = carPrice * Math.pow(1 - depreciation / 100, YEARS);
  const depreciationLoss = carPrice - carValueIn5yr;

  // If instead invested the deposit + monthly payments
  const monthlyInvestRate = investReturn / 100 / 12;
  let investPortfolio = deposit;
  for (let m = 0; m < YEARS * 12; m++) {
    investPortfolio =
      investPortfolio * (1 + monthlyInvestRate) + monthlyPayment;
  }

  const wealthGap = Math.abs(investPortfolio - carValueIn5yr);
  const investIsBetter = investPortfolio > carValueIn5yr;

  const incomeRatio =
    monthlyIncome > 0 ? (monthlyPayment / monthlyIncome) * 100 : 0;
  const isAffordable = incomeRatio <= 15;

  const maxVal = Math.max(investPortfolio, carValueIn5yr, 1);
  const carPct = Math.max(10, (carValueIn5yr / maxVal) * 100);
  const investPct = Math.max(10, (investPortfolio / maxVal) * 100);

  // Year snapshots
  const yearSnapshots = Array.from({ length: YEARS }, (_, i) => {
    const yr = i + 1;
    const carVal = carPrice * Math.pow(1 - depreciation / 100, yr);
    let portfolio = deposit;
    for (let m = 0; m < yr * 12; m++) {
      portfolio = portfolio * (1 + monthlyInvestRate) + monthlyPayment;
    }
    return { yr, carVal, portfolio };
  });

  const maxYearVal = Math.max(
    ...yearSnapshots.map((s) => Math.max(s.carVal, s.portfolio)),
    1,
  );

  let verdict = "";
  if (incomeRatio > 20) {
    verdict = `Your monthly instalment is ${incomeRatio.toFixed(0)}% of income — above the 15% guideline. This vehicle is financially aggressive for your income level. Even if you proceed, consider a shorter term or larger deposit to reduce total interest paid (${fmtZAR(totalInterest)}).`;
  } else if (investIsBetter && wealthGap > 200000) {
    verdict = `Investing the equivalent of your vehicle payments builds ${fmtZAR(wealthGap)} more wealth than the car retains in 5 years. That said, vehicle ownership has real practical value — the question is whether the gap justifies it or whether a less expensive vehicle achieves the same lifestyle goal.`;
  } else if (investIsBetter) {
    verdict = `The investment scenario marginally outperforms vehicle ownership in pure wealth terms (+${fmtZAR(wealthGap)}). At ${incomeRatio.toFixed(1)}% of income, the instalment is within the guideline — the financial cost is manageable if the vehicle is necessary.`;
  } else {
    verdict = `Under these parameters, both paths are comparable over 5 years. If the vehicle is a practical necessity, proceeding is financially defensible — focus on minimising the interest cost with a larger deposit or shorter term.`;
  }

  return (
    <div className="studio-page" style={{ "--studio-accent": ACCENT }}>
      <div className="studio-header">
        <div className="studio-header-left">
          <div className="studio-eyebrow">Mobility Studio</div>
          <h1>Car vs Invest</h1>
          <p>
            Compare the 5-year wealth impact of financing a vehicle against
            investing the equivalent payments - including real depreciation,
            total interest cost, and income affordability.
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
        <div className="studio-inputs-panel">
          <div className="inputs-panel-title">Inputs</div>

          <div className="input-section-label">Your Profile</div>
          <StudioInput
            label="Monthly Income"
            value={monthlyIncome}
            onChange={setMonthlyIncome}
            step={2000}
            prefix="R"
          />

          <div className="input-section-label">Vehicle Finance</div>
          <StudioInput
            label="Vehicle Price"
            value={carPrice}
            onChange={setCarPrice}
            step={10000}
            prefix="R"
          />
          <StudioInput
            label="Deposit %"
            value={depositPct}
            onChange={setDepositPct}
            step={5}
            suffix="%"
          />
          <StudioInput
            label="Interest Rate"
            value={interestRate}
            onChange={setInterestRate}
            step={0.25}
            suffix="%"
          />
          <StudioInput
            label="Loan Term (months)"
            value={loanTerm}
            onChange={setLoanTerm}
            step={12}
            min={12}
          />

          <div className="input-section-label">Assumptions</div>
          <StudioInput
            label="Annual Depreciation"
            value={depreciation}
            onChange={setDepreciation}
            step={1}
            suffix="%"
          />
          <StudioInput
            label="Investment Return (alternative)"
            value={investReturn}
            onChange={setInvestReturn}
            step={0.5}
            suffix="%"
          />
        </div>

        <div className="studio-outputs-panel" key={runKey}>
          <div className="outputs-panel-title">Results</div>

          <div>
            <div className="output-section-title">Key Figures</div>
            <div className="key-metrics">
              <div className={`key-metric ${incomeRatio > 20 ? "" : "accent"}`}>
                <span className="km-label">Monthly Instalment</span>
                <span
                  className={`km-value ${incomeRatio > 20 ? "negative" : ""}`}
                >
                  {fmtZAR(monthlyPayment)}
                </span>
                <span className="km-sub">
                  {incomeRatio.toFixed(1)}% of income
                </span>
              </div>
              <div className="key-metric">
                <span className="km-label">Total Interest</span>
                <span className="km-value negative">
                  {fmtZAR(totalInterest)}
                </span>
                <span className="km-sub">over {loanTerm} months</span>
              </div>
              <div className="key-metric">
                <span className="km-label">Car Value (5yr)</span>
                <span className="km-value">{fmtZAR(carValueIn5yr)}</span>
                <span className="km-sub">lost {fmtZAR(depreciationLoss)}</span>
              </div>
            </div>
          </div>

          <hr className="output-divider" />

          {/* Affordability indicator */}
          <div>
            <div className="output-section-title">Income Affordability</div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  flex: 1,
                  height: 14,
                  background: "#eee",
                  borderRadius: 6,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${Math.min(incomeRatio, 100)}%`,
                    background:
                      incomeRatio > 20
                        ? "#cc0000"
                        : incomeRatio > 15
                          ? "#ff9900"
                          : ACCENT,
                    borderRadius: 6,
                    transition: "width 0.6s ease",
                  }}
                />
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, minWidth: 40 }}>
                {incomeRatio.toFixed(1)}%
              </span>
            </div>
            <p
              style={{
                fontSize: 11.5,
                color: "var(--text-light)",
                marginTop: 6,
              }}
            >
              Recommended maximum: 15% of gross income.{" "}
              {isAffordable ? "✓ Within guideline." : "⚠ Exceeds guideline."}
            </p>
          </div>

          <hr className="output-divider" />

          <div>
            <div className="output-section-title">5-Year Wealth Comparison</div>
            <div className="comp-bar-row result-reveal">
              <span className="comp-bar-label">Vehicle</span>
              <div className="comp-bar-track">
                <div
                  className="comp-bar-fill"
                  style={{ width: `${carPct}%`, background: ACCENT }}
                />
              </div>
              <span className="comp-bar-amount">{fmtZAR(carValueIn5yr)}</span>
            </div>
            <div className="comp-bar-row result-reveal">
              <span className="comp-bar-label">Investing</span>
              <div className="comp-bar-track">
                <div
                  className="comp-bar-fill"
                  style={{ width: `${investPct}%`, background: "#e81313" }}
                />
              </div>
              <span className="comp-bar-amount">{fmtZAR(investPortfolio)}</span>
            </div>
          </div>

          <hr className="output-divider" />

          <div>
            <div className="output-section-title">Year-by-Year Trajectory</div>
            {yearSnapshots.map((s) => (
              <div className="projection-year-row result-reveal" key={s.yr}>
                <span className="proj-year">Y{s.yr}</span>
                <div className="proj-bar-wrap">
                  <span className="proj-bar-mini-label">Car value</span>
                  <div className="proj-bar-track">
                    <div
                      className="proj-bar-fill"
                      style={{
                        width: `${(s.carVal / maxYearVal) * 100}%`,
                        background: ACCENT,
                      }}
                    />
                  </div>
                </div>
                <div className="proj-bar-wrap">
                  <span className="proj-bar-mini-label">Portfolio</span>
                  <div className="proj-bar-track">
                    <div
                      className="proj-bar-fill"
                      style={{
                        width: `${(s.portfolio / maxYearVal) * 100}%`,
                        background: "#e81313",
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <hr className="output-divider" />

          <div className="verdict-box result-reveal">
            <span className="verdict-label">Studio Verdict</span>
            <p className="verdict-text">{verdict}</p>
          </div>

          <div className="edu-box">
            <strong>Why vehicles are unique assets:</strong> Unlike property,
            vehicles are depreciating assets - they lose value every year
            regardless of the market. South African new vehicles typically lose
            15–20% of value in year 1 alone. Financing adds interest cost on top
            of depreciation. The question is never whether a car loses money; it
            always does. The question is whether the practical or professional
            value justifies that cost.
          </div>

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
                  <strong>Vehicle depreciation</strong> is applied as compound
                  annual decline at the specified rate. SA averages: 15% for
                  mid-range sedans, up to 25% for luxury vehicles in year 1.
                </p>
                <p>
                  <strong>Monthly instalment</strong> uses the standard annuity
                  formula. Interest rate default is prime (11.75%) + 0.75%
                  dealer margin.
                </p>
                <p>
                  <strong>Investment alternative</strong> compounds the deposit
                  amount plus each monthly instalment at the specified annual
                  return rate, modelling what the same capital would earn.
                </p>
                <p>
                  <strong>Limitations:</strong> Excludes insurance, maintenance,
                  fuel, and licence costs — which typically add R2 000–R5
                  000/month. Including these would strengthen the investing case
                  further.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CarVsInvestStudio;
