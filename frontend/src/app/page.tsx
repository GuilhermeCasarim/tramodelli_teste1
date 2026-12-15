'use client';

import { useCallback, useEffect, useState } from 'react';
import { loginAdmin } from '../services/api';
import {
  createOrder,
  createProduct,
  deleteProduct,
  getOrders,
  getProducts,
  updateOrderStatus,
  updateProduct,
} from '../services/api';
import { Order, OrderStatus, Product } from '../types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { toast } from 'sonner';

const STATUS_LABELS: Record<
  OrderStatus,
  { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }
> = {
  PENDING: { label: 'Pendente', variant: 'secondary' },
  PREPARING: { label: 'Preparando', variant: 'default' },
  DELIVERED: { label: 'Entregue', variant: 'outline' },
  CANCELED: { label: 'Cancelado', variant: 'destructive' },
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Estado do formulário de Novo Pedido
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [orderModalOpen, setOrderModalOpen] = useState(false);

  // Estado do formulário de Novo Produto
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('');

  // Estado do formulário de Edição de Produto
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPrice, setEditPrice] = useState('');

  //Login/Autenticação
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // 1. Mantém refreshData para chamadas após ações do usuário (botões/modais)
  async function refreshData() {
    const hasToken = Boolean(localStorage.getItem('tramodelli_token'));

    try {
      const productsData = await getProducts();
      setProducts(productsData);

      if (hasToken) {
        const ordersData = await getOrders();
        setOrders(ordersData);
        setIsAuthenticated(true);
      } else {
        setOrders([]);
        setIsAuthenticated(false);
      }
    } catch (error) {
      setOrders([]);
      setIsAuthenticated(false);
      console.warn(error);
      toast.error('Erro ao carregar dados do servidor.');
    } finally {
      setLoading(false);
    }
  }

  // 2. No useEffect inicial, declara a função async internamente (padrão oficial React 19)
  useEffect(() => {
    const initPage = async () => {
      const loggedIn = Boolean(localStorage.getItem('tramodelli_token'));
      try {
        const productsData = await getProducts();
        setProducts(productsData);
        setIsAuthenticated(loggedIn);

        if (loggedIn) {
          const ordersData = await getOrders();
          setOrders(ordersData);
        }
      } catch (error) {
        console.warn(error);
        toast.error('Erro ao carregar dados do servidor.');
      } finally {
        setLoading(false);
      }
    };

    void initPage();
  }, []);

  // --- AÇÕES DE PEDIDO ---
  function openOrderModal(product: Product) {
    setSelectedProduct(product);
    setQuantity(1);
    setCustomerName('');
    setCustomerPhone('');
    setOrderModalOpen(true);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setIsLoggingIn(true);

    try {
      const response = await loginAdmin(loginEmail, loginPassword);
      localStorage.setItem('tramodelli_token', response.access_token);
      setIsAuthenticated(true);
      setIsLoginModalOpen(false);
      setLoginEmail('');
      setLoginPassword('');
      toast.success('Login realizado com sucesso!');
      await refreshData(); // Carrega produtos e pedidos agora que está logado
    } catch (error) {
      console.warn(error);
      toast.error('E-mail ou senha inválidos.');
    } finally {
      setIsLoggingIn(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('tramodelli_token');
    setIsAuthenticated(false);
    setOrders([]); // Limpa os pedidos da memória ao sair
    toast.info('Sessão encerrada.');
  }

  async function handleCreateOrder(e: React.FormEvent) {

    e.preventDefault();
    await refreshData(); // Se for visitante, recarrega só produtos; se for admin, recarrega ambos

    if (!selectedProduct) return;

    try {
      await createOrder({
        customerName,
        customerPhone,
        productId: selectedProduct.id,
        quantity: Number(quantity),
      });
      setOrderModalOpen(false);
      toast.success('Encomenda registrada com sucesso!');
      await refreshData();
    } catch (error) {
      toast.error('Erro ao registrar pedido. Verifique os dados informados.');
      console.error(error);
    }
  }

  async function handleStatusChange(orderId: number, newStatus: OrderStatus) {
    try {
      await updateOrderStatus(orderId, newStatus);
      toast.success(`Status do pedido #${orderId} atualizado.`);
      await refreshData();
    } catch (error) {
      toast.error('Erro ao atualizar status do pedido.');
      console.error(error);
    }
  }

  // --- AÇÕES DE PRODUTO ---
  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    await refreshData(); // Se for visitante, recarrega só produtos; se for admin, recarrega ambos
    if (!isAuthenticated) {
      toast.error('Você precisa estar logado para registrar pedidos.');
      return;
    }
    try {
      await createProduct({
        name: prodName,
        description: prodDesc || undefined,
        price: Number(prodPrice),
        available: true,
      });
      setProdName('');
      setProdDesc('');
      setProdPrice('');
      setProductModalOpen(false);
      toast.success('Doce adicionado ao catálogo!');
      await refreshData();
    } catch (error) {
      toast.error('Erro ao cadastrar produto. Verifique o nome e o preço.');
      console.error(error);
    }
  }

  function openEditModal(product: Product) {
    setEditingProduct(product);
    setEditName(product.name);
    setEditDesc(product.description ?? '');
    setEditPrice(String(product.price));
    setEditModalOpen(true);
  }

  async function handleUpdateProduct(e: React.FormEvent) {
    e.preventDefault();
    await refreshData(); // Se for visitante, recarrega só produtos; se for admin, recarrega ambos
    if (!isAuthenticated) {
      toast.error('Você precisa estar logado para registrar pedidos.');
      return;
    }
    if (!editingProduct) return;

    try {
      await updateProduct(editingProduct.id, {
        name: editName,
        description: editDesc || undefined,
        price: Number(editPrice),
      });
      setEditModalOpen(false);
      setEditingProduct(null);
      toast.success('Produto atualizado com sucesso!');
      await refreshData();
    } catch (error) {
      toast.error('Erro ao salvar alterações do produto.');
      console.error(error);
    }
  }

  async function handleToggleAvailability(product: Product) {
    try {
      await updateProduct(product.id, { available: !product.available });
      toast.info(
        !product.available
          ? `${product.name} ativado na vitrine.`
          : `${product.name} marcado como esgotado.`,
      );
      await refreshData();
    } catch (error) {
      toast.error('Erro ao alterar disponibilidade.');
      console.error(error);
    }
  }

  async function handleDeleteProduct(id: number) {
    await refreshData(); // Se for visitante, recarrega só produtos; se for admin, recarrega ambos
    if (!isAuthenticated) {
      toast.error('Você precisa estar logado para registrar pedidos.');
      return;
    }
    if (!confirm('Tem certeza que deseja excluir este doce?')) return;
    try {
      await deleteProduct(id);
      toast.success('Doce removido do catálogo.');
      await refreshData();
    } catch (error) {
      toast.error(
        'Não foi possível excluir (pode haver pedidos vinculados a este produto).',
      );
      console.error(error);
    }
  }

  const formatBRL = (value: number) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <main className="min-h-screen bg-zinc-50 p-6 md:p-10">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Cabeçalho */}
        <header className="flex flex-col gap-2 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
              Tramodelli Doces Artesanais
            </h1>
            <p className="text-sm text-zinc-500">
              Vitrine de encomendas e painel de controle de produção
            </p>
            {isAuthenticated ? (
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={handleLogout}
              >
                Sair
              </Button>
            ) :
              (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => setIsLoginModalOpen(true)}
                >
                  Entrar
                </Button>
              )}
          </div>
          <Badge variant="outline" className="w-fit text-xs">
            {
              orders.filter(
                (o) => o.status === 'PENDING' || o.status === 'PREPARING',
              ).length
            }{' '}
            pedidos ativos
          </Badge>
        </header>

        {loading ? (
          <p className="text-center text-zinc-500">Carregando dados da loja...</p>
        ) : (
          <Tabs defaultValue="vitrine" className="space-y-6">
            <TabsList>
              <TabsTrigger value="vitrine" className="gap-2">
                <ShoppingBag className="h-4 w-4" />
                Vitrine & Encomendas
              </TabsTrigger>
              <TabsTrigger value="pedidos" className="gap-2">
                Pedidos ({orders.length})
              </TabsTrigger>
              <TabsTrigger value="produtos" className="gap-2">
                <UtensilsCrossed className="h-4 w-4" />
                Gerenciar Catálogo
              </TabsTrigger>
            </TabsList>

            {/* ABA 1: VITRINE */}
            <TabsContent value="vitrine">
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <Card
                    key={product.id}
                    className="flex flex-col justify-between"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-lg">{product.name}</CardTitle>
                        <Badge
                          variant={product.available ? 'default' : 'secondary'}
                        >
                          {product.available ? 'Disponível' : 'Esgotado'}
                        </Badge>
                      </div>
                      <CardDescription>
                        {product.description ||
                          'Doce artesanal feito sob encomenda.'}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold text-zinc-900">
                        {formatBRL(product.price)}
                      </p>
                    </CardContent>
                    <CardFooter>
                      <Button
                        className="w-full"
                        disabled={!product.available}
                        onClick={() => openOrderModal(product)}
                      >
                        Fazer Pedido
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* ABA 2: PAINEL DE PEDIDOS */}
            <TabsContent value="pedidos">
              <Card>
                <CardHeader>
                  <CardTitle>Pedidos Recebidos</CardTitle>
                  <CardDescription>
                    Acompanhe e atualize o status de preparo e entrega.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>Cliente</TableHead>
                        <TableHead>Doce</TableHead>
                        <TableHead>Qtd</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Alterar Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">
                            #{order.id}
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">
                              {order.customerName}
                            </div>
                            <div className="text-xs text-zinc-500">
                              {order.customerPhone}
                            </div>
                          </TableCell>
                          <TableCell>{order.product?.name}</TableCell>
                          <TableCell>{order.quantity}x</TableCell>
                          <TableCell className="font-semibold">
                            {formatBRL(order.totalValue)}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={STATUS_LABELS[order.status].variant}
                            >
                              {STATUS_LABELS[order.status].label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Select
                              value={order.status}
                              onValueChange={(val) =>
                                handleStatusChange(order.id, val as OrderStatus)
                              }
                            >
                              <SelectTrigger className="w-[150px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="PENDING">Pendente</SelectItem>
                                <SelectItem value="PREPARING">
                                  Preparando
                                </SelectItem>
                                <SelectItem value="DELIVERED">
                                  Entregue
                                </SelectItem>
                                <SelectItem value="CANCELED">
                                  Cancelado
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ABA 3: GERENCIAR CATÁLOGO */}
            <TabsContent value="produtos" className="space-y-4">
              <div className="flex justify-end">
                <Button
                  className="gap-2"
                  onClick={() => setProductModalOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  Novo Doce
                </Button>
              </div>

              {/* MODAL DE NOVO PRODUTO */}
              <Dialog
                open={productModalOpen}
                onOpenChange={setProductModalOpen}
              >
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Cadastrar Novo Doce</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateProduct} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="prodName">Nome do Doce</Label>
                      <Input
                        id="prodName"
                        placeholder="Ex: Palha Italiana Tradicional"
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="prodDesc">Descrição</Label>
                      <Input
                        id="prodDesc"
                        placeholder="Ex: Brigadeiro cremoso com biscoito maisena"
                        value={prodDesc}
                        onChange={(e) => setProdDesc(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="prodPrice">Preço (R$)</Label>
                      <Input
                        id="prodPrice"
                        type="number"
                        step="0.01"
                        min="0.01"
                        placeholder="10.00"
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      Salvar Produto
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>

              {/* MODAL DE EDIÇÃO DE PRODUTO */}
              <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Editar Doce</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleUpdateProduct} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="editName">Nome do Doce</Label>
                      <Input
                        id="editName"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="editDesc">Descrição</Label>
                      <Input
                        id="editDesc"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="editPrice">Preço (R$)</Label>
                      <Input
                        id="editPrice"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      Salvar Alterações
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>

              <Card>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Produto</TableHead>
                        <TableHead>Preço</TableHead>
                        <TableHead>Disponibilidade</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {products.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell>
                            <div className="font-medium">{product.name}</div>
                            <div className="text-xs text-zinc-500">
                              {product.description}
                            </div>
                          </TableCell>
                          <TableCell>{formatBRL(product.price)}</TableCell>
                          <TableCell>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleToggleAvailability(product)}
                            >
                              {product.available
                                ? 'Marcar Esgotado'
                                : 'Ativar na Vitrine'}
                            </Button>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditModal(product)}
                              >
                                <Pencil className="h-4 w-4 text-zinc-600" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteProduct(product.id)}
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}

        {/* MODAL DE NOVO PEDIDO */}
        <Dialog open={orderModalOpen} onOpenChange={setOrderModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Encomendar: {selectedProduct?.name}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">Seu Nome</Label>
                <Input
                  id="customerName"
                  placeholder="Ex: João Silva"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerPhone">WhatsApp / Telefone</Label>
                <Input
                  id="customerPhone"
                  placeholder="Ex: 43999887766"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantidade</Label>
                <Input
                  id="quantity"
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  required
                />
              </div>
              {selectedProduct && (
                <div className="rounded-md bg-zinc-100 p-3 text-sm font-medium text-zinc-800">
                  Total estimado: {formatBRL(selectedProduct.price * quantity)}
                </div>
              )}
              <Button type="submit" className="w-full">
                Confirmar Encomenda
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {isLoginModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
              <h2 className="mb-4 text-xl font-bold text-gray-800">Acesso Administrativo</h2>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">E-mail</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@loja.com"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Senha</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsLoginModalOpen(false)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50"
                  >
                    {isLoggingIn ? 'Entrando...' : 'Entrar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}