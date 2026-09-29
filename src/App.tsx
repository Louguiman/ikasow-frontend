
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Provider as ReduxProvider } from "react-redux";
import { store } from "@/store/store";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Properties from "./pages/Properties";
import PropertyDetail from "./pages/PropertyDetail";
import PropertyNew from "./pages/PropertyNew";
import PropertyEdit from "./pages/PropertyEdit";
import Clients from "./pages/Clients";
import ClientDetail from "./pages/ClientDetail";
import ClientNew from "./pages/ClientNew";
import ClientEdit from "./pages/ClientEdit";
import Leases from "./pages/Leases";
import LeaseNew from "./pages/LeaseNew";
import LeaseEdit from "./pages/LeaseEdit";
import LeaseDetail from "./pages/LeaseDetail";
import Mandates from "./pages/Mandates";
import Maintenance from "./pages/Maintenance";
import MaintenanceDetailPage from "./pages/MaintenanceDetailPage";
import MaintenanceNew from "./pages/MaintenanceNew";
import MaintenanceEdit from "./pages/MaintenanceEdit";
import Billing from "./pages/Billing";
import BillingDetail from "./pages/BillingDetail";
import BillingNew from "./pages/BillingNew";
import BillingEdit from "./pages/BillingEdit";
import Payments from "./pages/Payments";
import PaymentsNew from "./pages/PaymentsNew";
import PaymentsDetail from "./pages/PaymentsDetail";
import PaymentsEdit from "./pages/PaymentsEdit";
import Documents from "./pages/Documents";
import DocumentNew from "./pages/DocumentNew";
import DocumentEdit from "./pages/DocumentEdit";
import DocumentDetail from "./pages/DocumentDetail";
import Calendar from "./pages/Calendar";
import Subscription from "./pages/Subscription";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Agents from "./pages/Agents";
import NotFound from "./pages/NotFound";
import Leads from "./pages/Leads";
import LeadDetailPage from "./pages/LeadDetailPage";
import Users from "./pages/Users";
import UserDetail from "./pages/UserDetail";
import UserNew from "./pages/UserNew";
import UserEdit from "./pages/UserEdit";
import Agencies from "./pages/Agencies";
import AgencyDetail from "./pages/AgencyDetail";
import AgencyNew from "./pages/AgencyNew";
import AgencyEdit from "./pages/AgencyEdit";
import Tenants from "./pages/Tenants";
import TenantDetail from "./pages/TenantDetail";
import TenantNew from "./pages/TenantNew";
import TenantEdit from "./pages/TenantEdit";

// Public portal pages
import PublicHome from "./pages/public/PublicHome";
import PublicProperties from "./pages/public/PublicProperties";
import PublicPropertyDetail from "./pages/public/PublicPropertyDetail";
import PublicAbout from "./pages/public/PublicAbout";
import PublicContact from "./pages/public/PublicContact";

const queryClient = new QueryClient();

const RootRedirect = () => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  return isAuthenticated ? <Navigate to="/admin/dashboard" replace /> : <Navigate to="/auth" replace />;
};

const App = () => (
  <ReduxProvider store={store}>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public portal routes - no authentication required */}
              <Route path="/" element={<PublicHome />} />
              <Route path="/properties" element={<PublicProperties />} />
              <Route path="/properties/:slug" element={<PublicPropertyDetail />} />
              <Route path="/about" element={<PublicAbout />} />
              <Route path="/contact" element={<PublicContact />} />

              {/* Admin dashboard routes - authentication required */}
              <Route path="/admin" element={<RootRedirect />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/admin/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/admin/properties" element={<ProtectedRoute><Properties /></ProtectedRoute>} />
              <Route path="/admin/properties/new" element={<ProtectedRoute><PropertyNew /></ProtectedRoute>} />
              <Route path="/admin/properties/:id" element={<ProtectedRoute><PropertyDetail /></ProtectedRoute>} />
              <Route path="/admin/properties/edit/:id" element={<ProtectedRoute><PropertyEdit /></ProtectedRoute>} />
              <Route path="/admin/clients" element={<ProtectedRoute><Clients /></ProtectedRoute>} />
              <Route path="/admin/clients/new" element={<ProtectedRoute><ClientNew /></ProtectedRoute>} />
              <Route path="/admin/clients/:id" element={<ProtectedRoute><ClientDetail /></ProtectedRoute>} />
              <Route path="/admin/clients/edit/:id" element={<ProtectedRoute><ClientEdit /></ProtectedRoute>} />
              <Route path="/admin/leads" element={<ProtectedRoute><Leads /></ProtectedRoute>} />
              <Route path="/admin/leads/:id" element={<ProtectedRoute><LeadDetailPage /></ProtectedRoute>} />
              <Route path="/admin/users" element={<ProtectedRoute><Users /></ProtectedRoute>} />
              <Route path="/admin/users/new" element={<ProtectedRoute><UserNew /></ProtectedRoute>} />
              <Route path="/admin/users/:id" element={<ProtectedRoute><UserDetail /></ProtectedRoute>} />
              <Route path="/admin/users/edit/:id" element={<ProtectedRoute><UserEdit /></ProtectedRoute>} />
              <Route path="/admin/agencies" element={<ProtectedRoute><Agencies /></ProtectedRoute>} />
              <Route path="/admin/agencies/new" element={<ProtectedRoute><AgencyNew /></ProtectedRoute>} />
              <Route path="/admin/agencies/:id" element={<ProtectedRoute><AgencyDetail /></ProtectedRoute>} />
              <Route path="/admin/agencies/edit/:id" element={<ProtectedRoute><AgencyEdit /></ProtectedRoute>} />
              <Route path="/admin/tenants" element={<ProtectedRoute><Tenants /></ProtectedRoute>} />
              <Route path="/admin/tenants/new" element={<ProtectedRoute><TenantNew /></ProtectedRoute>} />
              <Route path="/admin/tenants/:id" element={<ProtectedRoute><TenantDetail /></ProtectedRoute>} />
              <Route path="/admin/tenants/edit/:id" element={<ProtectedRoute><TenantEdit /></ProtectedRoute>} />
              <Route path="/admin/leases" element={<ProtectedRoute><Leases /></ProtectedRoute>} />
              {/* `new` and `:id` overlap on 4 segments; React Router v6 ranks
                  the static segment above the dynamic one, so `new` wins
                  whatever the order. `edit/:id` is 5 segments and cannot match
                  `:id` at all. */}
              <Route path="/admin/leases/new" element={<ProtectedRoute><LeaseNew /></ProtectedRoute>} />
              <Route path="/admin/leases/:id" element={<ProtectedRoute><LeaseDetail /></ProtectedRoute>} />
              <Route path="/admin/leases/edit/:id" element={<ProtectedRoute><LeaseEdit /></ProtectedRoute>} />
              <Route path="/admin/mandates" element={<ProtectedRoute><Mandates /></ProtectedRoute>} />
              <Route path="/admin/maintenance" element={<ProtectedRoute><Maintenance /></ProtectedRoute>} />
              <Route path="/admin/maintenance/new" element={<ProtectedRoute><MaintenanceNew /></ProtectedRoute>} />
              <Route path="/admin/maintenance/:id" element={<ProtectedRoute><MaintenanceDetailPage /></ProtectedRoute>} />
              <Route path="/admin/maintenance/edit/:id" element={<ProtectedRoute><MaintenanceEdit /></ProtectedRoute>} />
              <Route path="/admin/billing" element={<ProtectedRoute><Billing /></ProtectedRoute>} />
              <Route path="/admin/billing/new" element={<ProtectedRoute><BillingNew /></ProtectedRoute>} />
              <Route path="/admin/billing/:id" element={<ProtectedRoute><BillingDetail /></ProtectedRoute>} />
              <Route path="/admin/billing/edit/:id" element={<ProtectedRoute><BillingEdit /></ProtectedRoute>} />
              <Route path="/admin/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
              <Route path="/admin/payments/new" element={<ProtectedRoute><PaymentsNew /></ProtectedRoute>} />
              <Route path="/admin/payments/:id" element={<ProtectedRoute><PaymentsDetail /></ProtectedRoute>} />
              <Route path="/admin/payments/edit/:id" element={<ProtectedRoute><PaymentsEdit /></ProtectedRoute>} />
              <Route path="/admin/documents" element={<ProtectedRoute><Documents /></ProtectedRoute>} />
              <Route path="/admin/documents/new" element={<ProtectedRoute><DocumentNew /></ProtectedRoute>} />
              <Route path="/admin/documents/edit/:id" element={<ProtectedRoute><DocumentEdit /></ProtectedRoute>} />
              <Route path="/admin/documents/:id" element={<ProtectedRoute><DocumentDetail /></ProtectedRoute>} />
              <Route path="/admin/calendar" element={<ProtectedRoute><Calendar /></ProtectedRoute>} />
              <Route path="/admin/subscription" element={<ProtectedRoute><Subscription /></ProtectedRoute>} />
              <Route path="/admin/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/admin/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              <Route path="/admin/agents" element={<ProtectedRoute><Agents /></ProtectedRoute>} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ReduxProvider>
);

export default App;
