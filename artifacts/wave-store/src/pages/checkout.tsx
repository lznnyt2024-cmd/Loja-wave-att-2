import { useGetProduct, useCreateOrder, getGetProductQueryKey } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { useRoute, useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ArrowLeft, Loader2, ShieldCheck, Gamepad2, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Nome deve ter no mínimo 2 caracteres"),
  customerContact: z.string().min(3, "Informe seu Discord ou Nome no Jogo"),
  quantity: z.number().min(1, "Mínimo 1").max(10, "Máximo 10"),
});

export default function Checkout() {
  const [, params] = useRoute("/checkout/:productId");
  const productId = parseInt(params?.productId || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: product, isLoading: productLoading } = useGetProduct(productId, {
    query: {
      enabled: !!productId,
      queryKey: getGetProductQueryKey(productId)
    }
  });

  const createOrder = useCreateOrder();

  const form = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      customerContact: "",
      quantity: 1,
    },
  });

  const quantity = form.watch("quantity");
  const totalCents = product ? product.priceCents * quantity : 0;

  function onSubmit(values: z.infer<typeof checkoutSchema>) {
    if (!product) return;

    createOrder.mutate({
      data: {
        productId: product.id,
        quantity: values.quantity,
        customerName: values.customerName,
        customerContact: values.customerContact,
      }
    }, {
      onSuccess: (order) => {
        if (order.checkoutUrl) {
          window.location.href = order.checkoutUrl;
        } else {
          setLocation(`/order/${order.id}`);
        }
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "Erro ao criar pedido",
          description: "Não foi possível iniciar o checkout. Tente novamente.",
        });
      }
    });
  }

  if (productLoading) {
    return (
      <div className="container mx-auto px-4 py-32 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <h1 className="font-display font-bold text-3xl uppercase mb-4">Produto não encontrado</h1>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/">Voltar</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 lg:py-16 max-w-6xl">
      <Link href={`/product/${productId}`} className="inline-flex items-center gap-2 font-medium text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Voltar ao Produto
      </Link>

      <h1 className="font-display font-bold text-3xl lg:text-4xl uppercase tracking-tight mb-10">
        Finalizar Pedido
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Form */}
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="bg-card border border-border rounded-2xl p-6 lg:p-8 shadow-sm">
            <h2 className="font-display font-bold text-xl uppercase tracking-wider mb-6 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs">1</span>
              Seus Dados
            </h2>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-muted-foreground font-mono text-xs uppercase tracking-wider">Nome Completo</FormLabel>
                        <FormControl>
                          <Input className="h-12 bg-secondary/50 border-border/50 rounded-xl focus-visible:ring-primary/30" placeholder="Seu nome" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="customerContact"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-muted-foreground font-mono text-xs uppercase tracking-wider">Contato (Discord / In-game)</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Gamepad2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input className="h-12 pl-11 bg-secondary/50 border-border/50 rounded-xl focus-visible:ring-primary/30" placeholder="usuario#1234" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="pt-6 mt-6 border-t border-border/50">
                  <h2 className="font-display font-bold text-xl uppercase tracking-wider mb-6 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs">2</span>
                    Detalhes do Pedido
                  </h2>
                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem className="max-w-[200px]">
                        <FormLabel className="text-muted-foreground font-mono text-xs uppercase tracking-wider">Quantidade</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="1" 
                            max="10" 
                            className="h-12 bg-secondary/50 border-border/50 rounded-xl focus-visible:ring-primary/30 font-mono text-lg"
                            {...field} 
                            onChange={e => field.onChange(parseInt(e.target.value, 10))} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="pt-8 mt-8 border-t border-border/50">
                  <Button 
                    type="submit" 
                    className="w-full h-14 text-lg bg-primary hover:bg-primary/90 text-primary-foreground font-bold uppercase tracking-wider rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
                    disabled={createOrder.isPending}
                  >
                    {createOrder.isPending ? (
                      <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Processando...</>
                    ) : (
                      <>Pagar {formatPrice(totalCents)}</>
                    )}
                  </Button>
                  <p className="text-center text-xs text-muted-foreground mt-4 flex items-center justify-center gap-2">
                    <ShieldCheck className="w-4 h-4" /> Pagamento seguro e processamento imediato
                  </p>
                </div>
              </form>
            </Form>
          </div>
        </div>

        {/* Resumo */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="bg-secondary/20 border border-border rounded-2xl p-6 lg:p-8 sticky top-28">
            <h2 className="font-display font-bold text-lg uppercase tracking-wider mb-6 pb-4 border-b border-border/50">Resumo do Pedido</h2>
            
            <div className="flex gap-4 mb-6">
              <div className="w-20 h-20 rounded-xl bg-card border border-border flex items-center justify-center flex-shrink-0 p-2">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain drop-shadow-md" />
                ) : (
                  <div className="w-8 h-8 text-muted-foreground/30"><Gamepad2 className="w-full h-full" /></div>
                )}
              </div>
              <div className="flex flex-col justify-center">
                <h3 className="font-bold text-card-foreground line-clamp-2 leading-tight">{product.name}</h3>
                <p className="font-mono text-sm text-muted-foreground mt-1">Qtd: {quantity}</p>
              </div>
            </div>

            <div className="space-y-4 font-mono text-sm mb-6 border-b border-border/50 pb-6">
              <div className="flex justify-between items-center text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(totalCents)}</span>
              </div>
              <div className="flex justify-between items-center text-muted-foreground">
                <span>Taxas</span>
                <span className="text-green-500">Grátis</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-xl mb-8">
              <span className="font-sans font-bold">Total</span>
              <span className="font-mono font-bold text-primary">{formatPrice(totalCents)}</span>
            </div>

            <div className="bg-background rounded-xl p-4 border border-border flex items-start gap-3">
              <CreditCard className="w-5 h-5 flex-shrink-0 text-muted-foreground mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Você será redirecionado para a plataforma de pagamento seguro para finalizar a compra com PIX ou Cartão.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}