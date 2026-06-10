import { useState } from "react";
import "./SimulationLab.css";

const ACCENT = "#7b2fbe";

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

const fmtPct = (n) => `${(n || 0).toFixed(1)}%`;

function LocalVsOffStudio() {
  const [initialInvestment, setInitialInvestment] = useState(100000);
  const [monthlyContribution, setMonthlyContribution] = useState(3000);
  const [localReturn, setLocalReturn] = useState(8);
  const [offshoreReturn, setOffshoreReturn] = useState(11);
  const [zarDepreciation, setZarDepreciation] = useState(4);
  const [taxRate, setTaxRate] = useState(18);
  const [showMethodology, setShowMethodology] = useState(false);
  const [runKey, setRunKey] = useState(0);

  const YEARS = 5;

  // Helper: compound portfolio with monthly contributions
  const buildPortfolio = (initial, monthly, annualReturn) => {
    const monthlyRate = annualReturn / 100 / 12;
    let val = initial;
    for (let m = 0; m < YEARS * 12; m++) {
      val = val * (1 + monthlyRate) + monthly;
    }
    return val;
  };

  // Local: standard investment (dividends taxed, CGT on gains)
  const localRaw = buildPortfolio(
    initialInvestment,
    monthlyContribution,
    localReturn,
  );
  const localGain =
    localRaw - (initialInvestment + monthlyContribution * YEARS * 12);
  const cgtExclusion = 40000; // annual CGT exclusion
  const taxableGain = Math.max(0, localGain - cgtExclusion);
  const cgt = taxableGain * (taxRate / 100) * 0.4; // 40% inclusion rate
  const localAfterTax = localRaw - cgt;

  // Offshore in USD terms, then convert back at depreciated ZAR
  // Offshore return in USD + ZAR depreciation effect
  // If ZAR depreciates X% p.a., offshore USD return = offshoreReturn
  // ZAR equivalent return = (1 + offshoreReturn/100) * (1 + zarDepreciation/100) - 1
  const effectiveOffshoreReturn =
    ((1 + offshoreReturn / 100) * (1 + zarDepreciation / 100) - 1) * 100;

  const offshoreRaw = buildPortfolio(
    initialInvestment,
    monthlyContribution,
    effectiveOffshoreReturn,
  );
  // TFSA scenario: if in TFSA (R36k/yr limit), no tax on gains
  const annualContribution = monthlyContribution * 12;
  const tfsaEligible = annualContribution <= 36000;
  const offshoreAfterTax = tfsaEligible
    ? offshoreRaw
    : offshoreRaw -
      Math.max(
        0,
        (offshoreRaw - (initialInvestment + annualContribution * YEARS)) * 0.15,
      );

  const wealthGap = Math.abs(offshoreAfterTax - localAfterTax);
  const offshoreIsBetter = offshoreAfterTax >= localAfterTax;

  const maxVal = Math.max(offshoreAfterTax, localAfterTax, 1);
  const localPct = Math.max(10, (localAfterTax / maxVal) * 100);
  const offshorePct = Math.max(10, (offshoreAfterTax / maxVal) * 100);

  // Year snapshots
  const yearSnapshots = Array.from({ length: YEARS }, (_, i) => {
    const yr = i + 1;
    const localR = buildPortfolio(
      initialInvestment,
      monthlyContribution,
      localReturn,
    );
    const offR = buildPortfolio(
      initialInvestment,
      monthlyContribution,
      effectiveOffshoreReturn,
    );
    // simplified per-year
    const ly =
      initialInvestment * Math.pow(1 + localReturn / 100, yr) +
      monthlyContribution *
        12 *
        ((Math.pow(1 + localReturn / 100, yr) - 1) / (localReturn / 100));
    const oy =
      initialInvestment * Math.pow(1 + effectiveOffshoreReturn / 100, yr) +
      monthlyContribution *
        12 *
        ((Math.pow(1 + effectiveOffshoreReturn / 100, yr) - 1) /
          (effectiveOffshoreReturn / 100));
    return { yr, local: ly, offshore: oy };
  });

  const maxYearVal = Math.max(
    ...yearSnapshots.map((s) => Math.max(s.local, s.offshore)),
    1,
  );

  const diversificationPct = 40; // standard 40% offshore allocation note

  let verdict = "";
  if (
    Math.abs(zarDepreciation) < 1 &&
    Math.abs(offshoreReturn - localReturn) < 2
  ) {
    verdict =
      "Under near-identical assumptions, both portfolios produce similar outcomes. In practice, the ZAR has depreciated against major currencies over every 5-year period since 1994 — the historical case for offshore exposure is strong even when return rates look similar.";
  } else if (offshoreIsBetter) {
    verdict = `The offshore portfolio outperforms by ${fmtZAR(wealthGap)} over 5 years, driven by ${offshoreReturn}% USD returns amplified by ${zarDepreciation}% annual ZAR depreciation. The effective ZAR return is ${fmtPct(effectiveOffshoreReturn)} — significantly above the local scenario.${tfsaEligible ? " At R" + annualContribution.toLocaleString() + "/yr, your contributions fit within the R36 000 TFSA limit — all growth would be completely tax-free." : ""}`;
  } else {
    verdict = `Under these assumptions, the local portfolio marginally outperforms. This is unusual for extended periods — historically, rand weakness adds 3–5% annually to offshore ZAR returns. Consider whether your ZAR depreciation assumption is conservative.`;
  }

  return (
    <div className="studio-page" style={{ "--studio-accent": ACCENT }}>
      <div className="studio-header">
        <div className="studio-header-left">
          <div className="studio-eyebrow">Investing Studio</div>
          <h1>Local vs Offshore</h1>
          <p>
            Compare a South African equity portfolio against an offshore
            investment - factoring in ZAR depreciation, CGT, and TFSA tax
            advantages over a 5-year horizon.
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

          <div className="input-section-label">Portfolio</div>
          <StudioInput
            label="Initial Investment"
            value={initialInvestment}
            onChange={setInitialInvestment}
            step={10000}
            prefix="R"
          />
          <StudioInput
            label="Monthly Contribution"
            value={monthlyContribution}
            onChange={setMonthlyContribution}
            step={500}
            prefix="R"
          />

          <div className="input-section-label">Returns</div>
          <StudioInput
            label="SA Equity Return (e.g. JSE All Share)"
            value={localReturn}
            onChange={setLocalReturn}
            step={0.5}
            suffix="%"
          />
          <StudioInput
            label="Offshore Return in USD (e.g. S&P 500)"
            value={offshoreReturn}
            onChange={setOffshoreReturn}
            step={0.5}
            suffix="%"
          />

          <div className="input-section-label">SA Macro</div>
          <StudioInput
            label="ZAR Annual Depreciation vs USD"
            value={zarDepreciation}
            onChange={setZarDepreciation}
            step={0.5}
            suffix="%"
          />
          <StudioInput
            label="Your Marginal Tax Rate"
            value={taxRate}
            onChange={setTaxRate}
            step={1}
            suffix="%"
          />
        </div>

        <div className="studio-outputs-panel" key={runKey}>
          <div className="outputs-panel-title">Results</div>

          <div>
            <div className="output-section-title">Key Figures</div>
            <div className="key-metrics">
              <div className="key-metric">
                <span className="km-label">ZAR-Adjusted Return</span>
                <span className="km-value">
                  {fmtPct(effectiveOffshoreReturn)}
                </span>
                <span className="km-sub">effective offshore p.a.</span>
              </div>
              <div className="key-metric accent">
                <span className="km-label">TFSA Status</span>
                <span
                  className={`km-value ${tfsaEligible ? "positive" : "negative"}`}
                >
                  {tfsaEligible ? "Eligible" : "Over limit"}
                </span>
                <span className="km-sub">R36 000/yr max</span>
              </div>
              <div className="key-metric">
                <span className="km-label">CGT Saving (TFSA)</span>
                <span className="km-value positive">
                  {fmtZAR(tfsaEligible ? cgt : 0)}
                </span>
                <span className="km-sub">vs taxable account</span>
              </div>
            </div>
          </div>

          <hr className="output-divider" />

          {/* ZAR depreciation visual */}
          <div>
            <div className="output-section-title">ZAR Depreciation Impact</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 12,
                  color: "var(--text-light)",
                }}
              >
                <span>USD return alone</span>
                <span style={{ fontWeight: 700, color: "#1c1c1c" }}>
                  {fmtPct(offshoreReturn)}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 12,
                  color: "var(--text-light)",
                }}
              >
                <span>ZAR depreciation bonus</span>
                <span style={{ fontWeight: 700, color: "#1a7a1e" }}>
                  +{fmtPct(zarDepreciation)}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 13,
                  color: "#1c1c1c",
                  fontWeight: 700,
                  paddingTop: 6,
                  borderTop: "1px solid var(--border)",
                }}
              >
                <span>Effective ZAR return</span>
                <span style={{ color: ACCENT }}>
                  {fmtPct(effectiveOffshoreReturn)}
                </span>
              </div>
            </div>
          </div>

          <hr className="output-divider" />

          <div>
            <div className="output-section-title">5-Year After-Tax Wealth</div>
            <div className="comp-bar-row result-reveal">
              <span className="comp-bar-label">SA Local</span>
              <div className="comp-bar-track">
                <div
                  className="comp-bar-fill"
                  style={{ width: `${localPct}%`, background: "#cc7a00" }}
                />
              </div>
              <span className="comp-bar-amount">{fmtZAR(localAfterTax)}</span>
            </div>
            <div className="comp-bar-row result-reveal">
              <span className="comp-bar-label">Offshore</span>
              <div className="comp-bar-track">
                <div
                  className="comp-bar-fill"
                  style={{ width: `${offshorePct}%`, background: ACCENT }}
                />
              </div>
              <span className="comp-bar-amount">
                {fmtZAR(offshoreAfterTax)}
              </span>
            </div>
          </div>

          <hr className="output-divider" />

          <div>
            <div className="output-section-title">Year-by-Year Growth</div>
            {yearSnapshots.map((s) => (
              <div className="projection-year-row result-reveal" key={s.yr}>
                <span className="proj-year">Y{s.yr}</span>
                <div className="proj-bar-wrap">
                  <span className="proj-bar-mini-label">SA Local</span>
                  <div className="proj-bar-track">
                    <div
                      className="proj-bar-fill"
                      style={{
                        width: `${(s.local / maxYearVal) * 100}%`,
                        background: "#cc7a00",
                      }}
                    />
                  </div>
                </div>
                <div className="proj-bar-wrap">
                  <span className="proj-bar-mini-label">Offshore</span>
                  <div className="proj-bar-track">
                    <div
                      className="proj-bar-fill"
                      style={{
                        width: `${(s.offshore / maxYearVal) * 100}%`,
                        background: ACCENT,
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
            <strong>The TFSA advantage:</strong> South Africa's Tax-Free Savings
            Account allows up to R36 000/year (R500 000 lifetime) with zero tax
            on interest, dividends, or capital gains. Over 20 years, this tax
            shield can add hundreds of thousands of rand. Even a modest 9%
            return in a TFSA beats a 10% return in a taxable account for most
            taxpayers.
            <br />
            <br />
            <strong>ZAR depreciation:</strong> The rand has lost value against
            the USD in every 5-year period since 1994. At 4% annual
            depreciation, a 10% USD return becomes 14.4% in rand terms. This
            structural tailwind is the core case for offshore exposure.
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
                  <strong>Offshore ZAR return</strong> is calculated as: (1 +
                  USD return) × (1 + ZAR depreciation) – 1. This models the
                  compounding effect of currency movement on rand-denominated
                  offshore returns.
                </p>
                <p>
                  <strong>Capital Gains Tax</strong> on local investments uses
                  SARS rules: 40% inclusion rate, R40 000 annual exclusion, at
                  your specified marginal tax rate. TFSA accounts (contributions
                  ≤ R36 000/yr) attract zero CGT.
                </p>
                <p>
                  <strong>Portfolio compounding</strong> uses monthly
                  compounding of the annual return divided by 12, with
                  contributions added each month.
                </p>
                <p>
                  <strong>Limitations:</strong> Excludes dividend withholding
                  tax (20% on foreign dividends), platform fees (typically
                  0.3–0.6% p.a.), and estate duty implications of offshore
                  holdings. These costs generally reduce the offshore advantage
                  slightly.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LocalVsOffStudio;
