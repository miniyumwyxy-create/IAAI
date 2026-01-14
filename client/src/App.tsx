import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import Home from "./pages/Home";
import Works from "./pages/Works";
import Client from "./pages/Client";
import Join from "./pages/Join";
import About from "./pages/About";
import WorkDetail from "./pages/WorkDetail";
// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminWorks from "./pages/admin/Works";
import AdminApplications from "./pages/admin/Applications";
import AdminLeads from "./pages/admin/Leads";
import AdminCreators from "./pages/admin/Creators";
import AdminSettings from "./pages/admin/Settings";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Home} />
      <Route path="/works" component={Works} />
      <Route path="/works/:id" component={WorkDetail} />
      <Route path="/client" component={Client} />
      <Route path="/join" component={Join} />
      <Route path="/about" component={About} />
      
      {/* Admin routes */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/works" component={AdminWorks} />
      <Route path="/admin/applications" component={AdminApplications} />
      <Route path="/admin/leads" component={AdminLeads} />
      <Route path="/admin/creators" component={AdminCreators} />
      <Route path="/admin/settings" component={AdminSettings} />
      
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
