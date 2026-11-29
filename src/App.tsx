import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Auth from "./pages/Auth.tsx";
import Quiz from "./pages/Quiz.tsx";
import Admin from "./pages/Admin.tsx";
import ArticleDetail from "./pages/ArticleDetail.tsx";
import CountryArticles from "./pages/CountryArticles.tsx";
import AllArticles from "./pages/AllArticles.tsx";

// Preserve previously shared hash links while exposing crawlable page URLs.
if (window.location.hash.startsWith("#/")) {
  const path = window.location.hash.slice(1);
  if (!path.startsWith("//")) {
    window.history.replaceState(
      null,
      "",
      import.meta.env.BASE_URL.replace(/\/$/, "") + path
    );
  }
}

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />

      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/admin" element={<Admin />} />

          <Route path="/article/:id" element={<ArticleDetail />} />

          <Route
            path="/country/:name"
            element={<CountryArticles />}
          />

          <Route path="/articles" element={<AllArticles />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>

    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
