import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAppStore } from "./stores/appStore";
import MainLayout from "./layouts/MainLayout";
import OnboardingPage from "./pages/Onboarding";
import LyricsWorkshop from "./pages/LyricsWorkshop";
import MusicGenerate from "./pages/MusicGenerate";
import MusicLibrary from "./pages/MusicLibrary";
import Settings from "./pages/Settings";
import Guide from "./pages/Guide";

export default function AppRouter() {
  const onboardingComplete = useAppStore((s) => s.onboardingComplete);

  if (!onboardingComplete) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="*" element={<Navigate to="/onboarding" replace />} />
        </Routes>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<LyricsWorkshop />} />
          <Route path="/generate" element={<MusicGenerate />} />
          <Route path="/library" element={<MusicLibrary />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
