import { useState } from "react";
import house from "../assets/house.svg";
import car from "../assets/car.svg";
import local from "../assets/local.svg";
import "../styles/global.css";
import "./SimulationLab.css";
import RentVsBuyStudio from "./RentVsBuyStudio";
import CarVsInvestStudio from "./CarVsInvestStudio";
import LocalVsOffStudio from "./LocalVsOffStudio";

const STUDIOS = [
  {
    id: "rent-vs-buy",
    icon: <img src={house} alt="House Icon" className="icon-image" />,
    name: "Rent vs Buy",
    sub: "Property",
    accent: "#1a7a1e",
  },
  {
    id: "car-vs-invest",
    icon: <img src={car} alt="Car Icon" className="icon-image" />,
    name: "Car vs Invest",
    sub: "Mobility",
    accent: "#0077b6",
  },
  {
    id: "local-vs-offshore",
    icon: <img src={local} alt="Local Icon" className="icon-image" />,
    name: "Local vs Offshore",
    sub: "Investing",
    accent: "#7b2fbe",
  },
];

function SimulationLab() {
  const [activeStudio, setActiveStudio] = useState("rent-vs-buy");

  const currentStudio = STUDIOS.find((s) => s.id === activeStudio);

  return (
    <div className="sim-lab">
      {/* LAB HERO */}
      <div className="sim-lab-hero page-animate-banner">
        <div className="sim-lab-hero-content">
          <div className="sim-lab-eyebrow">
            <span className="sim-lab-tag">Simulation Lab</span>
          </div>
          <h1>
            Model your <em>decisions</em>
            <br />
            before you make them.
          </h1>
          <p>
            Three studios. Real South African numbers. Adjust inputs and watch
            the outcomes shift, then use the verdict to inform your next move.
          </p>
        </div>
      </div>

      {/* STUDIO NAVIGATION */}
      <div className="studio-nav page-animate-stats">
        {STUDIOS.map((studio) => (
          <button
            key={studio.id}
            className={`studio-nav-tab ${activeStudio === studio.id ? "active" : ""}`}
            style={{ "--studio-accent": studio.accent }}
            onClick={() => setActiveStudio(studio.id)}
          >
            <span className="tab-icon">{studio.icon}</span>
            <span>
              <span className="tab-name">{studio.name}</span>
              <span className="tab-sub">{studio.sub}</span>
            </span>
          </button>
        ))}
      </div>

      {/* STUDIO CONTENT */}
      <div
        className="studio-wrapper page-animate-grid"
        style={{ "--studio-accent": currentStudio?.accent }}
      >
        {activeStudio === "rent-vs-buy" && <RentVsBuyStudio />}
        {activeStudio === "car-vs-invest" && <CarVsInvestStudio />}
        {activeStudio === "local-vs-offshore" && <LocalVsOffStudio />}
      </div>
    </div>
  );
}

export default SimulationLab;
