import "@/i18n";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Suspense } from "react";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Search from "@/pages/Search";
import MapPage from "@/pages/MapPage";
import CategoryPage from "@/pages/CategoryPage";
import Favorites from "@/pages/Favorites";
import PlaceDetail from "@/pages/PlaceDetail";
import Bookings from "@/pages/Bookings";
import AdminDashboard from "@/pages/AdminDashboard";
import PartnerDashboard from "@/pages/PartnerDashboard";
import ActivitiesPage from "@/pages/ActivitiesPage";
import ShopsPage from "@/pages/ShopsPage";
import JoinPartner from "@/pages/JoinPartner";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

const NO_FOOTER_PATHS = ["/map"];

function AppRouter() {
  return (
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
  );
}

function Layout() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={
          <div className="flex items-center justify-center h-screen">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-400 font-medium">Loading DzTour...</p>
            </div>
          </div>
        }>
          <AppRouter />
        </Suspense>
      </main>
      <Footer />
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
