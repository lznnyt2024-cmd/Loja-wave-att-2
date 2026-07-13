import { useEffect, useRef, useState } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk, useUser } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import ProductDetail from "@/pages/product";
import Checkout from "@/pages/checkout";
import OrderStatusPage from "@/pages/order";
import AdminDashboard from "@/pages/admin";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Route, Switch, Router as WouterRouter, useLocation, Redirect } from "wouter";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1 },
  },
});

// ── Clerk wiring — copy verbatim ───────────────────────────────────────────
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}
// ──────────────────────────────────────────────────────────────────────────

const ADMIN_EMAIL = "waveroleplay2026@gmail.com";

export function useIsAdmin() {
  const { user, isLoaded } = useUser();
  const isAdmin =
    isLoaded &&
    !!user &&
    user.emailAddresses.some((e) => e.emailAddress === ADMIN_EMAIL);
  return { isAdmin, isLoaded };
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
    socialButtonsVariant: "blockButton" as const,
  },
  variables: {
    colorPrimary: "#FF006B",
    colorForeground: "#f7f7f9",
    colorMutedForeground: "#8b8ba0",
    colorDanger: "#ef4444",
    colorBackground: "#0e0e18",
    colorInput: "#1a1a28",
    colorInputForeground: "#f7f7f9",
    colorNeutral: "#2e2e45",
    fontFamily: "'Outfit', sans-serif",
    borderRadius: "0.625rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-[#0e0e18] border border-[#2e2e45] rounded-2xl w-[440px] max-w-full overflow-hidden shadow-2xl shadow-[#FF006B]/10",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-white font-bold",
    headerSubtitle: "text-[#8b8ba0]",
    socialButtonsBlockButtonText: "text-white font-medium",
    socialButtonsBlockButton: "border border-[#2e2e45] hover:border-[#FF006B]/40 bg-[#1a1a28] transition-colors",
    formFieldLabel: "text-[#8b8ba0] text-sm",
    formFieldInput: "bg-[#1a1a28] border-[#2e2e45] text-white focus:border-[#FF006B]",
    formButtonPrimary: "bg-[#FF006B] hover:bg-[#e0005e] text-white font-bold",
    footerActionLink: "text-[#FF006B] hover:text-[#ff3385]",
    footerActionText: "text-[#8b8ba0]",
    dividerText: "text-[#8b8ba0]",
    dividerLine: "bg-[#2e2e45]",
    identityPreviewEditButton: "text-[#FF006B]",
    formFieldSuccessText: "text-green-400",
    alertText: "text-white",
    logoBox: "flex justify-center py-2",
    logoImage: "h-10 w-10",
    footerAction: "border-t border-[#2e2e45]",
    alert: "border border-[#2e2e45] bg-[#1a1a28]",
    otpCodeFieldInput: "bg-[#1a1a28] border-[#2e2e45] text-white",
    formFieldRow: "gap-2",
    main: "gap-4",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function AdminRoute() {
  const { isAdmin, isLoaded } = useIsAdmin();
  const { user } = useUser();
  if (!isLoaded) return null;
  if (!user) return <Redirect to="/sign-in" />;
  if (!isAdmin) return <Redirect to="/" />;
  return <AdminDashboard />;
}

// Invalidate React Query cache on user change
function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);

  return null;
}

function Router() {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Navbar />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/product/:id" component={ProductDetail} />
          <Route path="/checkout/:productId" component={Checkout} />
          <Route path="/order/:id" component={OrderStatusPage} />
          <Route path="/admin" component={AdminRoute} />
          <Route path="/sign-in/*?" component={SignInPage} />
          <Route path="/sign-up/*?" component={SignUpPage} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Acesso Restrito",
            subtitle: "Entre com sua conta autorizada",
          },
        },
        signUp: {
          start: {
            title: "Criar conta",
            subtitle: "Registre-se para acessar o painel",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <Router />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
