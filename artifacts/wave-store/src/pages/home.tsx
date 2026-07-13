import { useListProducts } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Zap, Star, Gem, Package, Tag, ArrowRight } from "lucide-react";
const heroBannerUrl = "/hero-banner.jpg";

export default function Home() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const categoryFilter = searchParams.get("category") || undefined;

  const listParams = categoryFilter
    ? { category: categoryFilter as "VEICULO" | "VIP" | "COIN" | "ITEM" }
    : {};

  const { data: products, isLoading } = useListProducts(
    listParams,
    { query: { queryKey: ["/api/products", listParams] } }
  );

  const CategoryIcon = ({ category }: { category: string }) => {
    switch (category) {
      case "VEICULO": return <Zap className="w-4 h-4" />;
      case "VIP": return <Star className="w-4 h-4" />;
      case "COIN": return <Gem className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  // Group products by category if no filter is applied
  const categories = categoryFilter 
    ? [categoryFilter]
    : ["VEICULO", "VIP", "COIN", "ITEM"];

  return (
    <div className="w-full min-h-screen bg-background">
      {/* Main Content Area */}
      <div className="container mx-auto px-4 py-8 lg:py-12">
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="rounded-xl border border-border bg-card animate-pulse h-[400px]" />
            ))}
          </div>
        ) : products?.length === 0 ? (
          <div className="text-center py-24 border border-border bg-card rounded-xl">
            <h3 className="font-display font-bold text-2xl uppercase mb-2">Nenhum item encontrado</h3>
            <p className="font-mono text-sm text-muted-foreground mb-6">Tente limpar os filtros de categoria.</p>
            <Button variant="outline" asChild>
              <Link href="/">Limpar Filtros</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-20">
            {categories.map((cat) => {
              const catProducts = products?.filter(p => p.category === cat) || [];
              if (catProducts.length === 0) return null;

              return (
                <div key={cat} className="space-y-6">
                  {/* Category Header Badge */}
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-mono text-sm font-bold uppercase tracking-wider">
                      <CategoryIcon category={cat} />
                      {cat}
                    </div>
                    
                    {!categoryFilter && (
                      <Link href={`/?category=${cat}`} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
                        Ver todos <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                  </div>

                  {/* Product Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                    {catProducts.map((product) => (
                      <div 
                        key={product.id} 
                        className="group flex flex-col rounded-xl border border-border bg-card overflow-hidden transition-all duration-300 hover:border-primary/50 hover:shadow-[0_0_30px_-10px_hsl(var(--primary))]"
                      >
                        {/* Image Container */}
                        <div className="aspect-[4/3] relative overflow-hidden bg-secondary/30 flex items-center justify-center p-4 sm:p-8">
                          {product.imageUrl ? (
                            <img 
                              src={product.imageUrl} 
                              alt={product.name} 
                              className="w-full h-full object-contain drop-shadow-2xl transition-transform duration-500 group-hover:scale-110"
                            />
                          ) : (
                            <div className="w-10 h-10 sm:w-16 sm:h-16 text-muted-foreground/30">
                              <CategoryIcon category={product.category} />
                            </div>
                          )}
                          
                          {/* Top right subtle badge (e.g. for highlights or just category icon) */}
                          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-background/80 backdrop-blur-sm border border-border flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                            <CategoryIcon category={product.category} />
                          </div>
                        </div>
                        
                        {/* Content */}
                        <div className="p-3 sm:p-5 flex flex-col flex-grow">
                          <h3 className="font-display font-bold text-sm sm:text-lg uppercase tracking-tight mb-1 text-card-foreground line-clamp-1">
                            {product.name}
                          </h3>
                          <p className="font-sans text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4 line-clamp-2 sm:min-h-[40px]">
                            {product.description}
                          </p>
                          
                          <div className="mt-auto">
                            <div className="flex flex-col gap-1 mb-3 sm:mb-5">
                              <div className="flex items-end gap-1.5 sm:gap-2 flex-wrap">
                                <span className="font-mono font-bold text-lg sm:text-2xl text-card-foreground">
                                  {formatPrice(product.priceCents)}
                                </span>
                                {/* Mock crossed out original price - typically you'd have this in data */}
                                <span className="font-mono text-xs sm:text-sm text-muted-foreground line-through mb-0.5 sm:mb-1 opacity-50">
                                  {formatPrice(Math.round(product.priceCents * 1.2))}
                                </span>
                              </div>
                              <span className="font-sans text-[10px] sm:text-xs text-green-500/80 font-medium">
                                Entrega imediata
                              </span>
                            </div>
                            
                            <Link href={`/product/${product.id}`} className="block w-full">
                              <Button className="w-full h-9 sm:h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-bold uppercase tracking-wider rounded-lg shadow-lg shadow-primary/20 transition-all active:scale-[0.98] flex items-center justify-center gap-1 sm:gap-2 group/btn text-[11px] sm:text-sm px-1 sm:px-2 tracking-tight sm:tracking-wider">
                                <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover/btn:-translate-x-1 shrink-0" />
                                <span className="whitespace-nowrap">Comprar</span>
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}