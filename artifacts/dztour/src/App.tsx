import "@/i18n";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Lazy-load all pages for code splitting & faster initial load
const Home = lazy(() => import("@/pages/Home"));
const Login = lazy(() => import("@/pages/Login"));
const Register = lazy(() => import("@/pages/Register"));
const Search = lazy(() => import("@/pages/Search"));
const MapPage = lazy(() => import("@/pages/MapPage"));
const CategoryPage = lazy(() => import("@/pages/CategoryPage"));
const Favorites = lazy(() => import("@/pages/Favorites"));
const PlaceDetail = lazy(() => import("@/pages/PlaceDetail"));
const Bookings = lazy(() => import("@/pages/Bookings"));
const AdminDashboard = lazy(() => import("@/pages/AdminDashboard"));
const PartnerDashboard = lazy(() => import("@/pages/PartnerDashboard"));
const ActivitiesPage = lazy(() => import("@/pages/ActivitiesPage"));
const ShopsPage = lazy(() => import("@/pages/ShopsPage"));
const JoinPartner = lazy(() => import("@/pages/JoinPartner"));
const TipazaPage = lazy(() => import("@/pages/TipazaPage"));
const GhardaiaPage = lazy(() => import("@/pages/GhardaiaPage"));
const AlgiersPage = lazy(() => import("@/pages/AlgiersPage"));
const OranPage = lazy(() => import("@/pages/OranPage"));
const ConstantinePage = lazy(() => import("@/pages/ConstantinePage"));
const NotFound = lazy(() => import("@/pages/not-found"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,      // 5 minutes — data stays fresh
      gcTime: 30 * 60 * 1000,        // 30 minutes — keep in cache
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const NO_FOOTER_PATHS = ["/map"];

const PageLoader = () => (
  <div className="flex items-center justify-center h-[60vh]">
    <div className="flex flex-col items-center gap-4">
      <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-gray-400 font-semibold">Loading…</p>
    </div>
  </div>
);

function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/search" component={Search} />
        <Route path="/map" component={MapPage} />
        <Route path="/attractions">
          {() => <CategoryPage category="attraction" />}
        </Route>
        <Route path="/restaurants">
          {() => <CategoryPage category="restaurant" />}
        </Route>
        <Route path="/hotels">
          {() => <CategoryPage category="hotel" />}
        </Route>
        <Route path="/transport">
          {() => <CategoryPage category="transport" />}
        </Route>
        <Route path="/guides">
          {() => <CategoryPage category="guide" />}
        </Route>
        <Route path="/activities" component={ActivitiesPage} />
        <Route path="/shops" component={ShopsPage} />
        <Route path="/tipaza" component={TipazaPage} />
        <Route path="/ghardaia" component={GhardaiaPage} />
        <Route path="/algiers" component={AlgiersPage} />
        <Route path="/oran" component={OranPage} />
        <Route path="/constantine" component={ConstantinePage} />
        <Route path="/join" component={JoinPartner} />
        <Route path="/favorites" component={Favorites} />
        <Route path="/bookings" component={Bookings} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/partner" component={PartnerDashboard} />
        <Route path="/place/:id">
          {(params) => <PlaceDetail id={params.id} />}
        </Route>
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function Layout() {
  const [location] = useLocation();
  const hideFooter = NO_FOOTER_PATHS.some((p) => location === p || location.startsWith(p + "/"));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      <Navbar />
      <main className="flex-1">
        <AppRouter />
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Layout />
        </WouterRouter>
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;
