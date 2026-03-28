import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";

import { Layout } from "@/components/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Notes from "@/pages/Notes";
import Library from "@/pages/Library";
import Tools from "@/pages/Tools";
import Commands from "@/pages/Commands";
import PayloadLab from "@/pages/PayloadLab";
import CryptoTools from "@/pages/CryptoTools";
import NetTools from "@/pages/NetTools";
import FileVault from "@/pages/FileVault";
import AIEngine from "@/pages/AIEngine";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

// Auth Guard Component
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function Router() {
  const { isAuthenticated } = useAuth();

  // If not authenticated, always show login regardless of route
  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <Switch>
      <Route path="/" component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/notes" component={() => <ProtectedRoute component={Notes} />} />
      <Route path="/library" component={() => <ProtectedRoute component={Library} />} />
      <Route path="/tools" component={() => <ProtectedRoute component={Tools} />} />
      <Route path="/commands" component={() => <ProtectedRoute component={Commands} />} />
      <Route path="/payload-lab" component={() => <ProtectedRoute component={PayloadLab} />} />
      <Route path="/crypto-tools" component={() => <ProtectedRoute component={CryptoTools} />} />
      <Route path="/net-tools" component={() => <ProtectedRoute component={NetTools} />} />
      <Route path="/file-vault" component={() => <ProtectedRoute component={FileVault} />} />
      <Route path="/ai-engine" component={() => <ProtectedRoute component={AIEngine} />} />
      
      {/* Catch-all for protected routes */}
      <Route component={() => (
        <Layout>
          <div className="flex flex-col items-center justify-center h-[60vh] text-center">
            <h1 className="text-6xl font-bold text-danger hacker-glow-danger mb-4">404</h1>
            <h2 className="text-2xl text-primary mb-2">SECTOR_NOT_FOUND</h2>
            <p className="text-primary/60">The requested memory block does not exist.</p>
          </div>
        </Layout>
      )} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
