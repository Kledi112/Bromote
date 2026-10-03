import { Route } from "react-router-dom";
import { AppShell } from "./shell";
import { DiscoverPage } from "./discover";
import { CreatePage, CreditsPage, EarningsPage, LeaderboardPage, MinePage, ProfilePage } from "./secondary";

/** Mounted under /app/* — keeps marketing routes untouched. */
export function AppRoutes() {
  return (
    <Route path="/app" element={<AppShell />}>
      <Route index element={<DiscoverPage />} />
      <Route path="discover" element={<DiscoverPage />} />
      <Route path="promotions" element={<DiscoverPage />} />
      <Route path="create" element={<CreatePage />} />
      <Route path="promotions/create" element={<CreatePage />} />
      <Route path="mine" element={<MinePage />} />
      <Route path="earnings" element={<EarningsPage />} />
      <Route path="credits" element={<CreditsPage />} />
      <Route path="leaderboard" element={<LeaderboardPage />} />
      <Route path="profile" element={<ProfilePage />} />
    </Route>
  );
}
