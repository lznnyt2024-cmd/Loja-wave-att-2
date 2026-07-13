import { 
  useListProducts, 
  useListOrders, 
  useGetStoreSummary,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  useUpdateOrder,
  getListProductsQueryKey,
  getListOrdersQueryKey,
  getGetStoreSummaryQueryKey
} from "@workspace/api-client-react";
import { formatPrice, formatDate } from "@/lib/utils";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  XCircle,
  Loader2,
  RefreshCw,
  EyeOff,
  Eye,
  TrendingUp,
  CreditCard,
  Users,
  Clock
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "products" | "orders">("dashboard");
  
  return (
    <div className="min-h-[calc(100vh-144px)] flex flex-col md:flex-row bg-background">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-border bg-card/50 p-6 flex flex-col gap-2">
        <div className="font-display font-bold text-lg uppercase tracking-widest mb-8 text-muted-foreground">
          Painel Admin
        </div>
        
        <button 
          onClick={() => setActiveTab("dashboard")}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${activeTab === "dashboard" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
        >
          <LayoutDashboard className="w-4 h-4" /> Visão Geral
        </button>
        
        <button 
          onClick={() => setActiveTab("products")}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${activeTab === "products" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
        >
          <Package className="w-4 h-4" /> Produtos
        </button>
        
        <button 
          onClick={() => setActiveTab("orders")}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${activeTab === "orders" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
        >
          <ShoppingCart className="w-4 h-4" /> Pedidos
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-x-hidden">
        {activeTab === "dashboard" && <DashboardTab />}
        {activeTab === "products" && <ProductsTab />}
        {activeTab === "orders" && <OrdersTab />}
      </main>
    </div>
  );
}

function DashboardTab() {
  const { data: summary, isLoading } = useGetStoreSummary();
  const queryClient = useQueryClient();

  if (isLoading) return <div className="flex h-full items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!summary) return <div>Erro ao carregar resumo</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display font-bold text-3xl uppercase tracking-tight">Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">Visão geral do desempenho da loja</p>
        </div>
        <Button size="icon" variant="outline" className="rounded-full" onClick={() => queryClient.invalidateQueries({ queryKey: getGetStoreSummaryQueryKey() })}>
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
          </div>
          <p className="font-mono text-xs text-muted-foreground uppercase tracking-wider mb-1">Receita Total</p>
          <p className="font-mono font-bold text-3xl text-foreground">{formatPrice(summary.revenuePaidCents)}</p>
        </div>
        
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-muted-foreground" />
            </div>
          </div>
          <p className="font-mono text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Pedidos</p>
          <p className="font-mono font-bold text-3xl text-foreground">{summary.ordersCount}</p>
        </div>
        
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-green-500" />
            </div>
          </div>
          <p className="font-mono text-xs text-muted-foreground uppercase tracking-wider mb-1">Pedidos Pagos</p>
          <p className="font-mono font-bold text-3xl text-green-500">{summary.paidOrdersCount}</p>
        </div>
        
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
              <Package className="w-5 h-5 text-blue-500" />
            </div>
          </div>
          <p className="font-mono text-xs text-muted-foreground uppercase tracking-wider mb-1">Produtos Ativos</p>
          <p className="font-mono font-bold text-3xl text-blue-500">{summary.productsCount}</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
        <h3 className="font-sans font-bold text-sm uppercase tracking-widest text-muted-foreground mb-6">Vendas por Categoria</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {summary.ordersByCategory.map(cat => (
            <div key={cat.category} className="bg-secondary/50 rounded-xl p-5 border border-border/50">
              <p className="font-mono text-xs text-muted-foreground uppercase mb-2">{cat.category}</p>
              <p className="font-mono font-bold text-2xl">{cat.count}</p>
            </div>
          ))}
          {summary.ordersByCategory.length === 0 && (
            <p className="col-span-full text-sm text-muted-foreground py-4">Nenhum dado disponível no momento.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function ProductsTab() {
  const { data: products, isLoading } = useListProducts({ includeInactive: true });
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const deleteMutation = useDeleteProduct();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      category: formData.get("category") as any,
      priceCents: Math.round(parseFloat(formData.get("price") as string) * 100),
      imageUrl: (formData.get("imageUrl") as string) || null,
      active: formData.get("active") === "true"
    };

    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
          setEditingProduct(null);
          toast({ title: "Produto atualizado" });
        }
      });
    } else {
      createMutation.mutate({ data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
          setIsCreateOpen(false);
          toast({ title: "Produto criado" });
        }
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja deletar este produto?")) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
          toast({ title: "Produto deletado" });
        }
      });
    }
  };

  const handleToggleActive = (product: any) => {
    updateMutation.mutate({ id: product.id, data: { active: !product.active } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
      }
    });
  };

  if (isLoading) return <div className="flex h-full items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const ProductForm = ({ defaultValues, onCancel }: { defaultValues?: any, onCancel: () => void }) => (
    <form onSubmit={handleSave} className="space-y-5 mt-4">
      <div>
        <label className="text-xs text-muted-foreground uppercase font-mono mb-1.5 block">Nome</label>
        <Input name="name" defaultValue={defaultValues?.name} required className="h-10 bg-secondary/50 border-border" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-muted-foreground uppercase font-mono mb-1.5 block">Categoria</label>
          <select name="category" defaultValue={defaultValues?.category || "VEICULO"} className="flex h-10 w-full rounded-md border border-border bg-secondary/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
            <option value="VEICULO">VEICULO</option>
            <option value="VIP">VIP</option>
            <option value="COIN">COIN</option>
            <option value="ITEM">ITEM</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-muted-foreground uppercase font-mono mb-1.5 block">Preço (R$)</label>
          <Input name="price" type="number" step="0.01" min="1.00" defaultValue={defaultValues ? (defaultValues.priceCents / 100).toFixed(2) : ""} required className="h-10 bg-secondary/50 border-border" />
        </div>
      </div>
      <div>
        <label className="text-xs text-muted-foreground uppercase font-mono mb-1.5 block">Descrição</label>
        <Textarea name="description" defaultValue={defaultValues?.description} required className="min-h-[100px] bg-secondary/50 border-border" />
      </div>
      <div>
        <label className="text-xs text-muted-foreground uppercase font-mono mb-1.5 block">URL Imagem (opcional)</label>
        <Input name="imageUrl" defaultValue={defaultValues?.imageUrl || ""} className="h-10 bg-secondary/50 border-border" />
      </div>
      <div className="flex items-center gap-2 bg-secondary/30 p-3 rounded-lg border border-border/50">
        <input type="checkbox" name="active" value="true" defaultChecked={defaultValues ? defaultValues.active : true} className="w-4 h-4 rounded border-border text-primary focus:ring-primary" />
        <label className="text-sm font-medium">Produto visível na loja</label>
      </div>
      <div className="flex gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">Cancelar</Button>
        <Button type="submit" className="flex-1 bg-primary text-primary-foreground" disabled={createMutation.isPending || updateMutation.isPending}>Salvar Produto</Button>
      </div>
    </form>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display font-bold text-3xl uppercase tracking-tight">Catálogo</h2>
          <p className="text-sm text-muted-foreground mt-1">Gerencie os produtos da loja</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-primary text-primary-foreground rounded-full px-5"><Plus className="w-4 h-4" /> Novo Produto</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] border-border bg-card p-6">
            <DialogHeader>
              <DialogTitle className="font-display font-bold text-xl uppercase tracking-tight">Adicionar Produto</DialogTitle>
            </DialogHeader>
            <ProductForm onCancel={() => setIsCreateOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {editingProduct && (
        <Dialog open={!!editingProduct} onOpenChange={(o) => !o && setEditingProduct(null)}>
          <DialogContent className="sm:max-w-[500px] border-border bg-card p-6">
            <DialogHeader>
              <DialogTitle className="font-display font-bold text-xl uppercase tracking-tight">Editar Produto</DialogTitle>
            </DialogHeader>
            <ProductForm defaultValues={editingProduct} onCancel={() => setEditingProduct(null)} />
          </DialogContent>
        </Dialog>
      )}

      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="px-6 py-4 font-mono text-xs text-muted-foreground uppercase tracking-wider font-bold">Produto</th>
                <th className="px-6 py-4 font-mono text-xs text-muted-foreground uppercase tracking-wider font-bold">Categoria</th>
                <th className="px-6 py-4 font-mono text-xs text-muted-foreground uppercase tracking-wider font-bold">Preço</th>
                <th className="px-6 py-4 font-mono text-xs text-muted-foreground uppercase tracking-wider font-bold text-center">Status</th>
                <th className="px-6 py-4 font-mono text-xs text-muted-foreground uppercase tracking-wider font-bold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {products?.map(product => (
                <tr key={product.id} className="hover:bg-secondary/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-md bg-secondary flex items-center justify-center overflow-hidden flex-shrink-0">
                        {product.imageUrl ? <img src={product.imageUrl} className="w-full h-full object-cover" /> : <Package className="w-5 h-5 text-muted-foreground" />}
                      </div>
                      <div>
                        <div className="font-bold text-foreground line-clamp-1">{product.name}</div>
                        <div className="text-xs text-muted-foreground font-mono">ID: {product.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2 py-1 rounded bg-secondary text-xs font-mono font-medium text-muted-foreground">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono font-medium text-foreground">{formatPrice(product.priceCents)}</td>
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={() => handleToggleActive(product)}
                      className={`inline-flex items-center justify-center p-1.5 rounded-md transition-colors ${product.active ? 'text-primary bg-primary/10 hover:bg-primary/20' : 'text-muted-foreground bg-secondary hover:bg-secondary/80'}`}
                      title={product.active ? "Ocultar da loja" : "Mostrar na loja"}
                    >
                      {product.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Button size="icon" variant="ghost" className="w-8 h-8 text-muted-foreground hover:text-foreground" onClick={() => setEditingProduct(product)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="w-8 h-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(product.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
              {products?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground text-sm">Nenhum produto cadastrado ainda.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function OrdersTab() {
  const { data: orders, isLoading } = useListOrders();
  const updateOrder = useUpdateOrder();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleUpdateStatus = (id: number, status: any) => {
    updateOrder.mutate({ id, data: { status } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        toast({ title: `Status atualizado para ${status}` });
      }
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-yellow-500/10 text-yellow-500 border border-yellow-500/20"><Clock className="w-3 h-3" /> PENDENTE</span>;
      case 'PAID': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20"><CheckCircle2 className="w-3 h-3" /> PAGO</span>;
      case 'DELIVERED': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-green-500/10 text-green-500 border border-green-500/20"><CheckCircle2 className="w-3 h-3" /> ENTREGUE</span>;
      case 'CANCELLED': 
      case 'EXPIRED': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-destructive/10 text-destructive border border-destructive/20"><XCircle className="w-3 h-3" /> CANCELADO</span>;
      default: return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-secondary text-muted-foreground border border-border">{status}</span>;
    }
  };

  if (isLoading) return <div className="flex h-full items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display font-bold text-3xl uppercase tracking-tight">Pedidos</h2>
          <p className="text-sm text-muted-foreground mt-1">Acompanhe e gerencie as compras</p>
        </div>
        <Button size="icon" variant="outline" className="rounded-full" onClick={() => queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() })}>
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="px-6 py-4 font-mono text-xs text-muted-foreground uppercase tracking-wider font-bold">Pedido</th>
                <th className="px-6 py-4 font-mono text-xs text-muted-foreground uppercase tracking-wider font-bold">Cliente</th>
                <th className="px-6 py-4 font-mono text-xs text-muted-foreground uppercase tracking-wider font-bold">Produto</th>
                <th className="px-6 py-4 font-mono text-xs text-muted-foreground uppercase tracking-wider font-bold">Status</th>
                <th className="px-6 py-4 font-mono text-xs text-muted-foreground uppercase tracking-wider font-bold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {orders?.map(order => (
                <tr key={order.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-mono font-bold text-foreground">#{order.id}</div>
                    <div className="text-xs text-muted-foreground mt-1">{formatDate(order.createdAt)}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-foreground">{order.customerName}</div>
                    <div className="text-xs font-mono text-muted-foreground mt-1 bg-secondary/50 inline-block px-1.5 rounded">{order.customerContact}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-foreground max-w-[200px] truncate" title={order.productName}>{order.productName}</div>
                    <div className="text-xs text-muted-foreground font-mono mt-1">{order.quantity}x — {formatPrice(order.totalCents)}</div>
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(order.status)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end items-center gap-2">
                      {order.status === 'PAID' && (
                        <Button size="sm" variant="outline" className="h-8 border-green-500 text-green-500 hover:bg-green-500 hover:text-white text-xs" onClick={() => handleUpdateStatus(order.id, 'DELIVERED')} title="Marcar como Entregue">
                          <CheckCircle2 className="w-3 h-3 mr-1.5" /> Entregar
                        </Button>
                      )}
                      {(order.status === 'PENDING' || order.status === 'PAID') && (
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => { if(confirm('Cancelar pedido?')) handleUpdateStatus(order.id, 'CANCELLED') }} title="Cancelar Pedido">
                          <XCircle className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {orders?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground text-sm">Nenhum pedido encontrado.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}