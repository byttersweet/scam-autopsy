import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { checkHealth } from "./services/api";
import { HealthStatus } from "./types/forensics";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { OverviewPage } from "./pages/OverviewPage";
import { InvestigatePage } from "./pages/InvestigatePage";
import { ResultsPage } from "./pages/ResultsPage";
import { SamplesPage } from "./pages/SamplesPage";
import { HistoryPage } from "./pages/HistoryPage";

function getHeaderMeta(pathname: string): { title: string; subtitle: string } {
  if (pathname === "/") {
    return {
      title: "Forensic Overview",
      subtitle: "SCAM AUTOPSY — Every scam leaves clues. We uncover them.",
    };
  }
  if (pathname.startsWith("/investigate")) {
    return {
      title: "Investigation Workspace",
      subtitle: "Submit suspicious text, emails, URLs, or screenshots for analysis",
    };
  }
  if (pathname.startsWith("/results")) {
    return {
      title: "Forensic Investigation Report",
      subtitle: "Evidence-backed risk assessment and Scam Anatomy Map",
    };
  }
  if (pathname.startsWith("/samples")) {
    return {
      title: "Sample Cases",
      subtitle: "Run live backend investigations on preloaded fraud scenarios",
    };
  }
  if (pathname.startsWith("/history")) {
    return {
      title: "Investigation History",
      subtitle: "Recently analysed reports stored locally in your browser",
    };
  }
  return {
    title: "SCAM AUTOPSY",
    subtitle: "AI Digital Forensics & Scam Intelligence",
  };
}

function AppShell() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [healthChecked, setHealthChecked] = useState(false);

  useEffect(() => {
    let active = true;
    checkHealth()
      .then((res) => {
        if (active) {
          setHealth(res);
          setHealthChecked(true);
        }
      })
      .catch(() => {
        if (active) {
          setHealth(null);
          setHealthChecked(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const { title, subtitle } = getHeaderMeta(location.pathname);

  return (
    <div className="min-h-screen flex bg-navy text-ink">
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={title}
          subtitle={subtitle}
          onOpenMobile={() => setMobileOpen(true)}
          health={health}
          healthChecked={healthChecked}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/investigate" element={<InvestigatePage />} />
            <Route path="/results/:id" element={<ResultsPage />} />
            <Route path="/samples" element={<SamplesPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
