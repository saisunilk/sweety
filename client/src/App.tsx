import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ProtectedRoute, PublicOnlyRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { DailyReportPage } from "./pages/DailyReportPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { MonthlyReportDetailPage } from "./pages/MonthlyReportDetailPage";
import { MonthlyReportPage } from "./pages/MonthlyReportPage";
import { MonthlyReportsArchivePage } from "./pages/MonthlyReportsArchivePage";
import { ReadingFormPage } from "./pages/ReadingFormPage";
import { ReadingHistoryPage } from "./pages/ReadingHistoryPage";
import { RegisterPage } from "./pages/RegisterPage";

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/readings" element={<ReadingHistoryPage />} />
              <Route path="/readings/new" element={<ReadingFormPage />} />
              <Route path="/readings/:id/edit" element={<ReadingFormPage />} />
              <Route path="/reports/daily" element={<DailyReportPage />} />
              <Route
                path="/monthly-reports"
                element={<MonthlyReportsArchivePage />}
              />
              <Route
                path="/monthly-reports/:year/:month"
                element={<MonthlyReportDetailPage />}
              />
              <Route
                path="/reports/month-to-date"
                element={<MonthlyReportPage />}
              />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
