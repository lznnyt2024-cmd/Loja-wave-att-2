import { Link, useLocation } from "wouter";
import { ShoppingCart, Menu, X, ShieldAlert, Search, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();

  const navLinks = [
    { href: "/", label: "Início" },
    { href: "/?category=VEICULO", label: "Veículos" },
    { href: "/?category=VIP", label: "VIP" },
    { href: "/?category=COIN", label: "Coins" },
  ];

  return (
    <div className="w-full flex flex-col">
      {/* Top Banner */}
      <div className="w-full bg-primary py-1.5 px-4 text-center">
        <span className="text-primary-foreground font-mono text-xs font-bold uppercase tracking-wider">
          Utilize o CUPOM: WAVE Para 70% OFF na loja da <span className="notranslate" translate="no">Wave Roleplay</span>
        </span>
      </div>

      {/* Fixed Header */}
      <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex h-[72px] items-center justify-between gap-4 md:gap-8">
            
            {/* Logo area */}
            <div className="flex-shrink-0">
              <Link href="/" className="flex items-center gap-3 group">
                <div className="bg-primary rounded-lg w-10 h-10 flex items-center justify-center transition-transform group-hover:scale-105">
                  <span className="font-display font-black text-primary-foreground text-xl">W</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="notranslate font-display font-black text-xl md:text-2xl uppercase tracking-tighter" translate="no">
                    Wave Roleplay
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-primary fill-primary/20" />
                </div>
              </Link>
            </div>

            {/* Search Bar - Center */}
            <div className="hidden md:flex flex-1 max-w-xl relative">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder="Buscar produtos..." 
                  className="w-full h-10 bg-secondary/50 border border-border rounded-full pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground"
                />
              </div>
            </div>

            {/* Actions - Right */}
            <div className="flex items-center gap-3">
              <Link href="/admin" className="hidden sm:block">
                <Button variant="ghost" size="sm" className="font-medium text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/80">
                  <ShieldAlert className="w-4 h-4 mr-2" />
                  Admin
                </Button>
              </Link>

              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-5 h-10 font-bold tracking-wide shadow-lg shadow-primary/20 transition-all active:scale-95 hidden sm:flex">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Carrinho
              </Button>

              <Button size="icon" variant="ghost" className="sm:hidden text-foreground">
                <ShoppingCart className="w-5 h-5" />
              </Button>

              <button
                onClick={() => setIsOpen(!isOpen)}
                className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-foreground hover:bg-secondary transition-colors"
              >
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Categories Nav (Desktop) */}
        <div className="hidden md:block border-t border-border/50 bg-background/50">
          <div className="container mx-auto px-4 lg:px-8">
            <div className="flex items-center justify-center space-x-1 py-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-full transition-colors ${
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

        {/* Mobile Nav */}
        {isOpen && (
          <div className="md:hidden border-t border-border bg-background p-4 flex flex-col gap-4">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Buscar produtos..." 
                className="w-full h-10 bg-secondary/50 border border-border rounded-full pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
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
            <div className="pt-4 border-t border-border">
              <Link href="/admin" onClick={() => setIsOpen(false)}>
                <Button variant="outline" className="w-full justify-center text-muted-foreground">
                  <ShieldAlert className="w-4 h-4 mr-2" />
                  Painel Admin
                </Button>
              </Link>
            </div>
          </div>
        )}
      </nav>
    </div>
  );
}
