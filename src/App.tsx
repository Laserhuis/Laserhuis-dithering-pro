import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Seo from "@/components/Seo";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
const NotFound = lazy(() => import("./pages/NotFound.tsx"));
const LaserImagePreparation = lazy(() => import("./pages/LaserImagePreparation.tsx"));
const OneClickPage = lazy(() => import("./pages/OneClickPage.tsx"));
const EasyModePage = lazy(() => import("./pages/EasyModePage.tsx"));
const AdvancedModePage = lazy(() => import("./pages/AdvancedModePage.tsx"));
const ToolsetPage = lazy(() => import("./pages/ToolsetPage.tsx"));
const ToolPage = lazy(() => import("./pages/ToolPage.tsx"));
const FAQPage = lazy(() => import("./pages/FAQPage.tsx"));
const ContactPage = lazy(() => import("./pages/ContactPage.tsx"));
const PricingPage = lazy(() => import("./pages/PricingPage.tsx"));
const LoginPage = lazy(() => import("./pages/LoginPage.tsx"));
const SignupPage = lazy(() => import("./pages/SignupPage.tsx"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard.tsx"));
const UserDashboard = lazy(() => import("./pages/UserDashboard.tsx"));
const TutorialPage = lazy(() => import("./pages/TutorialPage.tsx"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Seo />
        <Suspense fallback={<div className="min-h-screen" />}>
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
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
