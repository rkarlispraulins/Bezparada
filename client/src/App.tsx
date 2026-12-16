import { lazy, Suspense } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import JuridiskasPersonas from "@/pages/juridiskas-personas";
import FAQ from "@/pages/faq";
import Kontakti from "@/pages/kontakti";
import Sikdatnes from "@/pages/sikdatnes";
import Privatums from "@/pages/privatums";
import { WhatsAppOpen } from "@/pages/whatsapp-open";
import { Paldies } from "@/pages/paldies";
import NotFound from "@/pages/not-found";
import { PasswordGate } from "@/components/password-gate";

// Live but not public yet: behind a password gate, and loaded only once unlocked.
const ParadaPiedzina = lazy(() => import("@/pages/parada-piedzina"));
const PARADA_PIEDZINA_PASSWORD_SHA256 = "96cae35ce8a9b0244178bf28e4966c2ce1b8385723a96a6b838858cdd6ca0a1e";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/juridiskas-personas-maksatnespeja" component={JuridiskasPersonas} />
      <Route path="/parada-piedzina">
        <PasswordGate passwordHash={PARADA_PIEDZINA_PASSWORD_SHA256} storageKey="gate:parada-piedzina">
          <Suspense fallback={<div className="min-h-screen bg-white" />}>
            <ParadaPiedzina />
          </Suspense>
        </PasswordGate>
      </Route>
      <Route path="/faq" component={FAQ} />
      <Route path="/kontakti" component={Kontakti} />
      <Route path="/sikdatnes" component={Sikdatnes} />
      <Route path="/privatums" component={Privatums} />
      <Route path="/whatsapp-open" component={WhatsAppOpen} />
      <Route path="/paldies" component={Paldies} />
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
