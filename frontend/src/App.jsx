import { Navigate, Route, Routes } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import DashboardPage from "./pages/DashboardPage";
import MessageAnalysisPage from "./pages/MessageAnalysisPage";
import LinkCheckerPage from "./pages/LinkCheckerPage";
import EducationPage from "./pages/EducationPage";
import ReportsPage from "./pages/ReportsPage";

function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="content-area">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/analyze-message" element={<MessageAnalysisPage />} />
          <Route path="/check-link" element={<LinkCheckerPage />} />
          <Route path="/education" element={<EducationPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
