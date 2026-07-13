import { useListProducts } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { Link } from "wouter";
import { ShoppingCart } from "lucide-react";
import { PixIcon } from "@/components/ui/pix-icon";

const CATEGORY_LABELS: Record<string, string> = {
  VEICULO: "Veículos",
  VIP: "VIP",
  COIN: "Coins",
  ITEM: "Itens",
};

export default function Home() {
  const searchParams = new URLSearchParams(window.location.search);
  const categoryFilter = searchParams.get("category") || undefined;

  const listParams = categoryFilter
    ? { category: categoryFilter as "VEICULO" | "VIP" | "COIN" | "ITEM" }
    : {};

  const { data: products, isLoading } = useListProducts(listParams, {
    query: { queryKey: ["/api/products", listParams] },
  });

  const categories = categoryFilter
    ? [categoryFilter]
    : ["VEICULO", "VIP", "COIN", "ITEM"];

  return (
    <div className="w-full min-h-screen bg-background">
      <div className="container mx-auto px-4 py-10 lg:py-14">
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-border bg-card animate-pulse h-[360px]" />
            ))}
          </div>
        ) : products?.length === 0 ? (
          <div className="text-center py-24 border border-border bg-card rounded-2xl">
            <h3 className="font-display font-bold text-2xl uppercase mb-2">Nenhum item encontrado</h3>
            <p className="text-sm text-muted-foreground mb-6">Tente limpar os filtros.</p>
            <Link href="/" className="inline-block px-6 py-2 border border-border rounded-full text-sm font-medium hover:border-primary/50 transition-colors">
              Limpar filtros
            </Link>
          </div>
        ) : (
          <div className="space-y-14">
            {categories.map((cat) => {
              const catProducts = products?.filter((p) => p.category === cat) || [];
              if (catProducts.length === 0) return null;

              return (
                <section key={cat}>
                  {/* Category label — outlined box like Hype RP */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="inline-block border-2 border-foreground/70 px-4 py-1.5 rounded-sm">
                      <span className="font-display font-black text-sm uppercase tracking-[0.15em] text-foreground">
                        {CATEGORY_LABELS[cat] ?? cat}
                      </span>
                    </div>
                    {!categoryFilter && (
                      <Link
                        href={`/?category=${cat}`}
                        className="text-xs font-semibold text-muted-foreground hover:text-primary transition-colors uppercase tracking-wide"
                      >
                        Ver todos →
                      </Link>
                    )}
                  </div>

                  {/* Product grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                    {catProducts.map((product) => {
                      const originalCents = Math.round(product.priceCents * 1.25);
                      const discountPct = Math.round(
                        ((originalCents - product.priceCents) / originalCents) * 100,
                      );

                      return (
                        <Link key={product.id} href={`/product/${product.id}`} className="block group">
                          <div className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden transition-all duration-300 hover:border-primary/40 hover:shadow-[0_0_24px_-6px_hsl(330,100%,50%,0.4)]">
                            {/* Image */}
                            <div className="relative aspect-square bg-secondary/30 overflow-hidden">
                              {product.imageUrl ? (
                                <img
                                  src={product.imageUrl}
                                  alt={product.name}
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <ShoppingCart className="w-10 h-10 text-muted-foreground/30" />
                                </div>
                              )}

                              {/* Discount badge */}
                              {discountPct > 0 && (
                                <div className="absolute top-2.5 left-2.5 bg-primary text-primary-foreground text-[10px] font-black uppercase px-2 py-0.5 rounded-full">
                                  {discountPct}% OFF
                                </div>
                              )}

                              {/* Pix watermark */}
                              <div className="absolute top-2.5 right-2.5 bg-background/70 backdrop-blur-sm rounded-full p-1">
                                <PixIcon className="w-5 h-5" />
                              </div>
                            </div>

                            {/* Info */}
                            <div className="p-3 sm:p-4 flex flex-col gap-3">
                              <h3 className="font-display font-bold text-sm sm:text-base uppercase tracking-tight line-clamp-1 text-card-foreground">
                                {product.name}
                              </h3>

                              {/* Price block */}
                              <div>
                                {/* Strikethrough original */}
                                <div className="flex items-center gap-1.5 mb-0.5">
                                  <span className="font-mono text-xs text-muted-foreground line-through opacity-60">
                                    {formatPrice(originalCents)}
                                  </span>
                                </div>

                                {/* Real price + pix icon */}
                                <div className="flex items-center justify-between">
                                  <span className="font-mono font-black text-lg sm:text-xl text-card-foreground">
                                    {formatPrice(product.priceCents)}
                                  </span>
                                  <PixIcon className="w-5 h-5 opacity-80" />
                                </div>

                                {/* À vista no Pix */}
                                <p className="text-[11px] text-green-400 font-medium mt-0.5">
                                  À vista no Pix
                                </p>
                              </div>

                              {/* CTA */}
                              <button className="w-full flex items-center justify-center gap-2 bg-secondary/80 hover:bg-primary hover:text-primary-foreground border border-border hover:border-primary text-foreground font-bold uppercase tracking-wider text-xs rounded-lg h-9 sm:h-10 transition-all duration-200 active:scale-[0.98]">
                                <ShoppingCart className="w-3.5 h-3.5" />
                                Comprar agora
                              </button>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
