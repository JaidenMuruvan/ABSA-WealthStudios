import { Routes, Route, BrowserRouter } from "react-router-dom";
import Login from "./pages/Login";
import Layout from "./components/Layout";
import MoneySnapShot from "./pages/MoneySnapShot";
import Tracks from "./pages/Tracks";
import FirstPropertyTrack from "./pages/FirstPropertyTrack";
import BalancedLifeTrack from "./pages/BalancedLifeTrack";
import GlobalInvestorTrack from "./pages/GlobalInvestorTrack";
import SimulationLab from "./pages/SimulationLab";
import { NudgeProvider } from "./context/NudgeContext";

function App() {
  return (
    <BrowserRouter>
      <NudgeProvider>
        <Routes>
          <Route path="/" element={<Login />} />

          <Route element={<Layout />}>
            <Route path="/dashboard" element={<MoneySnapShot />} />
            <Route path="/tracks" element={<Tracks />} />
            <Route
              path="/tracks/first-property"
              element={<FirstPropertyTrack />}
            />
            <Route
              path="/tracks/balanced-lifestyle"
              element={<BalancedLifeTrack />}
            />
            <Route
              path="/tracks/global-investor"
              element={<GlobalInvestorTrack />}
            />
            <Route path="/simulation" element={<SimulationLab />} />
          </Route>
        </Routes>
      </NudgeProvider>
    </BrowserRouter>
  );
}

export default App;
