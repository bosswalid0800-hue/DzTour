import "@/i18n";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";

// Lazy-load all pages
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
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const FaqPage = lazy(() => import("@/pages/FaqPage"));
const PartnerSignup = lazy(() => import("@/pages/PartnerSignup"));
const PricingPage = lazy(() => import("@/pages/PricingPage"));
const TermsPage = lazy(() => import("@/pages/TermsPage"));
const PrivacyPage = lazy(() => import("@/pages/PrivacyPage"));
const PaymentPage = lazy(() => import("@/pages/PaymentPage"));
const SbListingPage = lazy(() => import("@/pages/SbListingPage"));
const SbDetailPage = lazy(() => import("@/pages/SbDetailPage"));
const NotFound = lazy(() => import("@/pages/not-found"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function WhatsAppFAB() {
  return (
    <a
      href="https://wa.me/213557303447?text=Hello%20DzTour%2C%20I%20have%20a%20question..."
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 end-6 z-50 w-14 h-14 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-2xl shadow-green-500/40 flex items-center justify-center transition-all hover:scale-110 active:scale-95"
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
      </svg>
    </a>
  );
}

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
        <Route path="/partner/signup" component={PartnerSignup} />
        <Route path="/favorites" component={Favorites} />
        <Route path="/bookings" component={Bookings} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/partner" component={PartnerDashboard} />
        <Route path="/about" component={AboutPage} />
        <Route path="/contact" component={ContactPage} />
        <Route path="/faq" component={FaqPage} />
        <Route path="/pricing" component={PricingPage} />
        <Route path="/terms" component={TermsPage} />
        <Route path="/privacy" component={PrivacyPage} />
        <Route path="/payment" component={PaymentPage} />

        {/* ── Supabase-backed dynamic pages ─────────────────── */}
        <Route path="/sb/hotels">
          {() => <SbListingPage type="hotel" />}
        </Route>
        <Route path="/sb/hotels/:id">
          {(params) => <SbDetailPage id={params.id} type="hotel" />}
        </Route>
        <Route path="/sb/restaurants">
          {() => <SbListingPage type="restaurant" />}
        </Route>
        <Route path="/sb/restaurants/:id">
          {(params) => <SbDetailPage id={params.id} type="restaurant" />}
        </Route>
        <Route path="/sb/places">
          {() => <SbListingPage type="place" />}
        </Route>
        <Route path="/sb/places/:id">
          {(params) => <SbDetailPage id={params.id} type="place" />}
        </Route>
        <Route path="/sb/taxis">
          {() => <SbListingPage type="taxi" />}
        </Route>
        <Route path="/sb/taxis/:id">
          {(params) => <SbDetailPage id={params.id} type="taxi" />}
        </Route>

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
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <AppRouter />
      </main>
      {!hideFooter && <Footer />}
      <WhatsAppFAB />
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
