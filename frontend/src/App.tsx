import { Navigate, Route, Routes } from "react-router-dom";

import { AppShell } from "@/components/layout/AppShell";
import { AuthLayout } from "@/components/layout/AuthLayout";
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
      <Route element={<AuthLayout />}>
        <Route path="/connexion" element={<LoginPage />} />
        <Route path="/inscription" element={<RegisterPage />} />
      </Route>

      <Route element={<AppShell role="student" />}>
        <Route path="/offres" element={<OffersPage />} />
        <Route path="/offres/:offerId" element={<OfferDetailPage />} />
        <Route path="/candidatures" element={<ApplicationsPage />} />
        <Route path="/profil" element={<ProfilePage />} />
        <Route path="/profil/cv" element={<CvPage />} />
      </Route>

      <Route element={<AppShell role="company" />}>
        <Route path="/entreprise" element={<CompanyDashboardPage />} />
        <Route path="/entreprise/profil" element={<CompanyProfilePage />} />
        <Route path="/entreprise/offres/nouvelle" element={<OfferEditorPage />} />
        <Route path="/entreprise/offres/:offerId/modifier" element={<OfferEditorPage />} />
        <Route
          path="/entreprise/offres/:offerId/candidatures"
          element={<CompanyOfferApplicationsPage />}
        />
        <Route path="/entreprise/candidatures/:applicationId" element={<CandidatePage />} />
      </Route>

      <Route path="/" element={<Navigate to="/offres" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
