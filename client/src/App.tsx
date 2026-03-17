import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "./hooks/use-auth";
import { useEffect } from "react";

// Pages
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Auth from "@/pages/Auth";
import Home from "@/pages/Home";
import Reports from "@/pages/Reports";
import Journal from "@/pages/Journal";
import Chatbot from "@/pages/Chatbot";
import Profile from "@/pages/Profile";

function GuardedRoute({ component: Component }: { component: any }) {
  const { data: user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/auth");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading || !user) return null; // Or a beautiful loading screen

  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Landing} />
      <Route path="/auth" component={Auth} />

      {/* Protected Routes */}
      <Route path="/home">
        {() => <GuardedRoute component={Home} />}
      </Route>
      <Route path="/reports">
        {() => <GuardedRoute component={Reports} />}
      </Route>
      <Route path="/journal">
        {() => <GuardedRoute component={Journal} />}
      </Route>
      <Route path="/chatbot">
        {() => <GuardedRoute component={Chatbot} />}
      </Route>
      <Route path="/profile">
        {() => <GuardedRoute component={Profile} />}
      </Route>

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
