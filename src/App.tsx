import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation, useSearchParams } from "react-router-dom";
import { AboutPage } from "./pages/About";
import { HomePage } from "./pages/Home";
import { HowItWorksPage } from "./pages/HowItWorks";
import { RulesPage } from "./pages/Rules";
import { OnboardingIndex } from "./pages/onboarding/Index";
import { AccountPage } from "./pages/onboarding/Account";
import { GenesisPage } from "./pages/onboarding/Genesis";
import { VerifyPage } from "./pages/onboarding/Verify";
import { SkippedPage } from "./pages/onboarding/Skipped";
import { ContactPage } from "./pages/onboarding/Contact";
import { SuccessPage } from "./pages/onboarding/Success";
import { AuthProvider } from "./lib/auth";
import { ThemeProvider } from "./lib/theme";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** Surface OAuth errors (?error=…) that the server redirects back with. */
function OAuthErrorBanner() {
  const [params, setParams] = useSearchParams();
  const error = params.get("error");
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => {
      params.delete("error");
      setParams(params, { replace: true });
    }, 8000);
    return () => clearTimeout(t);
  }, [error, params, setParams]);
  if (!error) return null;
  return (
    <div className="fixed left-1/2 top-4 z-50 w-[min(560px,calc(100vw-2rem))] -translate-x-1/2 rounded-xl border border-red-400/30 bg-[#2a0f1e]/95 px-4 py-3 text-center text-[13.5px] text-[#FCF1D0] shadow-xl">
      {error}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <OAuthErrorBanner />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/rules" element={<RulesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/onboarding" element={<OnboardingIndex />} />
          <Route path="/onboarding/account" element={<AccountPage />} />
          <Route path="/onboarding/genesis" element={<GenesisPage />} />
          <Route path="/onboarding/verify" element={<VerifyPage />} />
          <Route path="/onboarding/skipped" element={<SkippedPage />} />
          <Route path="/onboarding/contact" element={<ContactPage />} />
          <Route path="/onboarding/success" element={<SuccessPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
    </ThemeProvider>
  );
}
