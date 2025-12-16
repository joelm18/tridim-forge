import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { CartProvider } from "@/contexts/CartContext";
import Index from "./pages/Index";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Auth from "./pages/Auth";
import Contact from "./pages/Contact";
import About from "./pages/About";
import ImageTo3D from "./pages/ImageTo3D";
import NotFound from "./pages/NotFound";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailure from "./pages/PaymentFailure";
import PaymentPending from "./pages/PaymentPending";
import { AuthProvider } from "./contexts/AuthContext";
import MyOrders from './pages/MyOrders';
import { AdminLayout } from './pages/admin/AdminLayout';
import { Dashboard } from './pages/admin/Dashboard';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminUsers } from './pages/admin/AdminUsers';
import RequestQuote from '@/pages/RequestQuote'; // Importe a página nova

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/produtos" element={<Products />} />
                <Route path="/orcamento" element={<RequestQuote />} /> {/* <--- ADICIONE ESTA LINHA */}
                <Route path="/produto/:id" element={<ProductDetail />} />
                <Route path="/carrinho" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/contato" element={<Contact />} />
                <Route path="/sobre" element={<About />} />
                {/* <Route path="/imagem-3d" element={<ImageTo3D />} /> */}
                <Route path="*" element={<NotFound />} />
                <Route path="/sucesso" element={<PaymentSuccess />} />
                <Route path="/falha" element={<PaymentFailure />} />
                <Route path="/pendente" element={<PaymentPending />} />
                <Route path="/meus-pedidos" element={<MyOrders />} />
                <Route path="/admin" element={<AdminLayout />}>
                <Route path="produtos" element={<AdminProducts />} />
                <Route path="usuarios" element={<AdminUsers />} />
                <Route index element={<Dashboard />} />
                <Route path="pedidos" element={<AdminOrders />} />
              </Route>
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </CartProvider>
      </AuthProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
