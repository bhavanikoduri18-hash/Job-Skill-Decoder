import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { SidebarLayout } from "./components/SidebarLayout";
import { AppProvider, useApp } from "./context/AppContext";
import { AnalysisResultsPage } from "./pages/AnalysisResultsPage";
import { AnalyzeJobPage } from "./pages/AnalyzeJobPage";
import { CareerDetailPage } from "./pages/CareerDetailPage";
import { CareerPathsPage } from "./pages/CareerPathsPage";
import { HomeDashboardPage } from "./pages/HomeDashboardPage";
import { InterviewPreparationPage } from "./pages/InterviewPreparationPage";
import { LearningProgressPage } from "./pages/LearningProgressPage";
import { LearningRoadmapPage } from "./pages/LearningRoadmapPage";
import { LoginPage } from "./pages/LoginPage";
import { MockTestCentrePage } from "./pages/MockTestCentrePage";
import { OpportunitiesPage } from "./pages/OpportunitiesPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SkillPortfolioPage } from "./pages/SkillPortfolioPage";

function ProtectedRoutes() {
  const { isAuthenticated } = useApp();

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route
        path="/"
        element={
          <SidebarLayout>
            <HomeDashboardPage />
          </SidebarLayout>
        }
      />
      <Route
        path="/analyze"
        element={
          <SidebarLayout>
            <AnalyzeJobPage />
          </SidebarLayout>
        }
      />
      <Route
        path="/analyze/results"
        element={
          <SidebarLayout>
            <AnalysisResultsPage />
          </SidebarLayout>
        }
      />
      <Route
        path="/analyze/results/:id"
        element={
          <SidebarLayout>
            <AnalysisResultsPage />
          </SidebarLayout>
        }
      />
      <Route
        path="/portfolio"
        element={
          <SidebarLayout>
            <SkillPortfolioPage />
          </SidebarLayout>
        }
      />
      <Route
        path="/roadmap"
        element={
          <SidebarLayout>
            <LearningRoadmapPage />
          </SidebarLayout>
        }
      />
      <Route
        path="/progress"
        element={
          <SidebarLayout>
            <LearningProgressPage />
          </SidebarLayout>
        }
      />
      <Route
        path="/mock-tests"
        element={
          <SidebarLayout>
            <MockTestCentrePage />
          </SidebarLayout>
        }
      />
      <Route
        path="/interview"
        element={
          <SidebarLayout>
            <InterviewPreparationPage />
          </SidebarLayout>
        }
      />
      <Route
        path="/careers"
        element={
          <SidebarLayout>
            <CareerPathsPage />
          </SidebarLayout>
        }
      />
      <Route
        path="/careers/:slug"
        element={
          <SidebarLayout>
            <CareerDetailPage />
          </SidebarLayout>
        }
      />
      <Route
        path="/opportunities"
        element={
          <SidebarLayout>
            <OpportunitiesPage />
          </SidebarLayout>
        }
      />
      <Route
        path="/profile"
        element={
          <SidebarLayout>
            <ProfilePage />
          </SidebarLayout>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ProtectedRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
