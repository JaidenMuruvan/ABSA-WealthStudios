import Navbar from "./Navbar";
import Footer from "./Footer";
import NudgeToast from "./NudgeToast";
import { Outlet } from "react-router-dom";

function Layout() {
  return (
    <div
      style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
    >
      <Navbar />
      <div style={{ flex: 1 }}>
        <Outlet />
      </div>
      <Footer />
      <NudgeToast />
    </div>
  );
}

export default Layout;
