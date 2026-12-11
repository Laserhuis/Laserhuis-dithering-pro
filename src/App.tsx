import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Seo from "@/components/Seo";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import LaserImagePreparation from "./pages/LaserImagePreparation.tsx";
import OneClickPage from "./pages/OneClickPage.tsx";
import EasyModePage from "./pages/EasyModePage.tsx";
import AdvancedModePage from "./pages/AdvancedModePage.tsx";
import ToolsetPage from "./pages/ToolsetPage.tsx";
import ToolPage from "./pages/ToolPage.tsx";
import FAQPage from "./pages/FAQPage.tsx";
import ContactPage from "./pages/ContactPage.tsx";
import PricingPage from "./pages/PricingPage.tsx";
import LoginPage from "./pages/LoginPage.tsx";
import SignupPage from "./pages/SignupPage.tsx";
import AdminDashboard from "./pages/AdminDashboard.tsx";
import UserDashboard from "./pages/UserDashboard.tsx";
import TutorialPage from "./pages/TutorialPage.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Seo />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/laser-image-preparation" element={<LaserImagePreparation />} />
          <Route path="/laser-image-preparation/one-click" element={<OneClickPage />} />
          <Route path="/laser-image-preparation/easy-mode" element={<EasyModePage />} />
          <Route path="/laser-image-preparation/advanced-mode" element={<AdvancedModePage />} />
          <Route path="/toolset" element={<ToolsetPage />} />
          <Route path="/toolset/:toolId" element={<ToolPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/tutorial" element={<TutorialPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
