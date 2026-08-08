import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Route, Switch } from "wouter";
import { Layout } from "@/components/layout";
import { UploadPage } from "@/pages/upload";
import { GalleryPage } from "@/pages/gallery";

const queryClient = new QueryClient();

function Router({ role }: { role: "user" | "admin" }) {
  return (
    <Layout role={role}>
      <Switch>
        <Route path="/" component={UploadPage} />
        <Route path="/gallery" component={GalleryPage} />
        <Route path="/admin" component={GalleryPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"user" | "admin">("user");

  // পাসওয়ার্ড লগইন চেক
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "1234") {
      setRole("user");
      setIsAuthenticated(true);
    } else if (password === "admin123") {
      setRole("admin");
      setIsAuthenticated(true);
    } else {
      alert("ভুল পাসওয়ার্ড! সঠিক পাসওয়ার্ড দিন।");
    }
  };

  // যদি ইউজার লগইন না করে থাকে
  if (!isAuthenticated) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "#f3f4f6",
        fontFamily: "sans-serif"
      }}>
        <div style={{
          padding: "30px",
          backgroundColor: "#ffffff",
          borderRadius: "12px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          textAlign: "center",
          maxWidth: "350px",
          width: "100%"
        }}>
          <h2 style={{ marginBottom: "10px", color: "#111827" }}>
            সিক্রেট অ্যাপসে স্বাগতম
          </h2>
          <p style={{ fontSize: "13px", color: "#6b7280", marginBottom: "20px" }}>
            আপনার পাসওয়ার্ডটি দয়া করে মনে রাখবেন
          </p>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              placeholder="পাসওয়ার্ড লিখুন"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: "90%",
                padding: "10px",
                marginBottom: "15px",
                borderRadius: "6px",
                border: "1px solid #d1d5db",
                fontSize: "14px"
              }}
            />
            <button
              type="submit"
              style={{
                width: "96%",
                padding: "10px",
                backgroundColor: "#2563eb",
                color: "#ffffff",
                border: "none",
                borderRadius: "6px",
                fontWeight: "bold",
                cursor: "pointer"
              }}
            >
              প্রবেশ করুন
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Router role={role} />
      </TooltipProvider>
    </QueryClientProvider>
  );
}