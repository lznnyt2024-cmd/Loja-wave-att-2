import { Link, useLocation } from "wouter";
import { ShoppingCart, Menu, X, Search, CheckCircle2, LogOut } from "lucide-react";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Show, useClerk, useUser } from "@clerk/react";
import { useIsAdmin } from "@/App";

const basePath = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
const COUPON = "WAVE";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();
  const { signOut } = useClerk();
  const { user } = useUser();
  const { isAdmin } = useIsAdmin();

  // Hidden login trigger: click logo 7 times quickly
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [, navigate] = useLocation();

  function handleLogoClick() {
    clickCountRef.current += 1;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    if (clickCountRef.current >= 7) {
      clickCountRef.current = 0;
      navigate("/sign-in");
      return;
    }
    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 1500);
  }

  const navLinks = [
    { href: "/", label: "Início" },
    { href: "/?category=VEICULO", label: "Veículos" },
    { href: "/?category=VIP", label: "VIP" },
    { href: "/?category=COIN", label: "Coins" },
  ];

  return (
    <div className="w-full flex flex-col">
      {/* Promo Banner */}
      <div className="w-full bg-primary py-2 px-4 text-center">
        <span className="text-primary-foreground font-sans text-xs font-bold uppercase tracking-widest">
          Utilize o cupom{" "}
          <span className="inline-block bg-white/20 text-white font-black px-2 py-0.5 rounded mx-1 tracking-wider">
            {COUPON}
          </span>{" "}
          e garanta 70% OFF em vários itens!
        </span>
      </div>

      {/* Fixed Header */}
      <nav className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/85 backdrop-blur-md">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex h-[68px] items-center justify-between gap-4 md:gap-8">

            {/* Logo — click 7× quickly to access admin login */}
            <div className="flex-shrink-0">
              <button
                onClick={handleLogoClick}
                className="flex items-center gap-3 group focus:outline-none"
                aria-label="Wave Roleplay"
              >
                <img
                  src={`${basePath}/logo.svg`}
                  alt="Wave Roleplay"
                  className="w-10 h-10 rounded-xl transition-transform group-hover:scale-105 select-none"
                  draggable={false}
                />
                <div className="flex items-center gap-1.5">
                  <span className="notranslate font-display font-black text-xl md:text-2xl uppercase tracking-tighter" translate="no">
                    Wave Roleplay
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-primary fill-primary/20" />
                </div>
              </button>
            </div>

            {/* Search — center */}
            <div className="hidden md:flex flex-1 max-w-xl relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar produto"
                className="w-full h-10 bg-secondary/60 border border-border rounded-full pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground"
              />
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              {/* Admin button — only for waveroleplay2026@gmail.com */}
              {isAdmin && (
                <Link href="/admin" className="hidden sm:block">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="font-medium text-sm text-primary hover:text-primary hover:bg-primary/10 border border-primary/30 rounded-full px-4"
                  >
                    Painel
                  </Button>
                </Link>
              )}

              {/* Sign-out for logged-in users (minimal, no sign-in button for buyers) */}
              <Show when="signed-in">
                <button
                  onClick={() => signOut({ redirectUrl: basePath || "/" })}
                  title={`Sair (${user?.emailAddresses[0]?.emailAddress})`}
                  className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </Show>

              {/* Cart */}
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-5 h-10 font-bold tracking-wide shadow-lg shadow-primary/20 transition-all active:scale-95 hidden sm:flex">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Carrinho
              </Button>
              <Button size="icon" variant="ghost" className="sm:hidden text-foreground">
                <ShoppingCart className="w-5 h-5" />
              </Button>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-foreground hover:bg-secondary transition-colors"
              >
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Category nav (desktop) */}
        <div className="hidden md:block border-t border-border/40 bg-background/50">
          <div className="container mx-auto px-4 lg:px-8">
            <div className="flex items-center justify-center space-x-1 py-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-full transition-colors ${
                    location === link.href
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile dropdown */}
        {isOpen && (
          <div className="md:hidden border-t border-border bg-background p-4 flex flex-col gap-4">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar produto"
                className="w-full h-10 bg-secondary/60 border border-border rounded-full pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`px-4 py-3 text-sm font-bold uppercase tracking-wider rounded-lg transition-colors ${
                    location === link.href
                      ? "text-primary bg-primary/10"
                      : "text-foreground hover:bg-secondary"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            {isAdmin && (
              <Link href="/admin" onClick={() => setIsOpen(false)}>
                <Button variant="outline" className="w-full border-primary/30 text-primary">
                  Painel Admin
                </Button>
              </Link>
            )}
          </div>
        )}
      </nav>
    </div>
  );
}
