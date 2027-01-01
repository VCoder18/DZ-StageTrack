import { Navigate, Route, Routes } from "react-router-dom";

import { AppShell } from "@/components/layout/AppShell";
import { RequireAuth } from "@/components/layout/RequireAuth";
import ApplicationsPage from "@/pages/ApplicationsPage";
import CandidatePage from "@/pages/CandidatePage";
import CompanyDashboardPage from "@/pages/CompanyDashboardPage";
import CompanyOfferApplicationsPage from "@/pages/CompanyOfferApplicationsPage";
import CompanyProfilePage from "@/pages/CompanyProfilePage";
import CvPage from "@/pages/CvPage";
import LoginPage from "@/pages/LoginPage";
import NotFoundPage from "@/pages/NotFoundPage";
import OfferDetailPage from "@/pages/OfferDetailPage";
import OfferEditorPage from "@/pages/OfferEditorPage";
import OffersPage from "@/pages/OffersPage";
import ProfilePage from "@/pages/ProfilePage";
import RegisterPage from "@/pages/RegisterPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<RequireAuth role="student" />}>
        <Route element={<AppShell role="student" />}>
          <Route path="/offers" element={<OffersPage />} />
          <Route path="/offers/:offerId" element={<OfferDetailPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/cv" element={<CvPage />} />
        </Route>
      </Route>

      <Route element={<RequireAuth role="company" />}>
        <Route element={<AppShell role="company" />}>
          <Route path="/company" element={<CompanyDashboardPage />} />
          <Route path="/company/profile" element={<CompanyProfilePage />} />
          <Route path="/company/offers/new" element={<OfferEditorPage />} />
          <Route path="/company/offers/:offerId/edit" element={<OfferEditorPage />} />
          <Route
            path="/company/offers/:offerId/applications"
            element={<CompanyOfferApplicationsPage />}
          />
          <Route path="/company/applications/:applicationId" element={<CandidatePage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/offers" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
