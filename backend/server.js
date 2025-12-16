import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { MercadoPagoConfig, Preference, Payment } from 'mercadopago';
import { PrismaClient } from '@prisma/client';
import multer from 'multer';
import path from 'path';
import fs from 'fs'; // Importante para deletar arquivos
import { fileURLToPath } from 'url';
require('dotenv').config;

// Configuração para __dirname em ES Modules (se estiver usando "type": "module" no package.json)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const prisma = new PrismaClient();

app.use(express.json());
app.use(cors());

// --- CONFIGURAÇÕES ---
const SECRET_KEY = process.env.JWT_SECRET; 
const VALOR_FRETE_GRATIS = 300.00;
const MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN; // <--- Lendo do .env

// CONFIGURE SEU IP AQUI PARA O MERCADO PAGO E LINKS DE IMAGEM
// Se estiver testando no PC: 'localhost'
// Se estiver testando no Celular: '192.168.X.X' (Seu IP real)
const MY_IP = '74.163.240.147'; // <--- ATUALIZE AQUI SE SEU IP MUDAR
const PORT = 3000;
const FRONTEND_PORT = 8080;

const BASE_URL = process.env.APP_URL || `http://localhost:${PORT}`;
const FRONTEND_URL = process.env.FRONTEND_URL || `http://localhost:5173`;

// --- MERCADO PAGO ---
const client = new MercadoPagoConfig({ accessToken: MP_ACCESS_TOKEN});

// --- HELPER: REGIÃO POR CEP ---
function getRegionByCEP(cep) {
  if (!cep) return 'default';
  const cleanCep = cep.replace(/\D/g, '');
  const prefix = parseInt(cleanCep.substring(0, 1));

  if (prefix >= 0 && prefix <= 3) return 'sudeste';
  if (prefix >= 4 && prefix <= 6) return 'norte_nordeste';
  if (prefix === 7) return 'centro_oeste';
  if (prefix >= 8 && prefix <= 9) return 'sul';

  return 'default';
}

// --- HELPER: DELETAR ARQUIVO ANTIGO ---
const deleteFileFromUrl = (fileUrl) => {
  if (!fileUrl || !fileUrl.includes('/uploads/')) return;
  
  try {
    // Pega apenas o nome do arquivo da URL completa
    const filename = fileUrl.split('/uploads/').pop();
    
    if (filename) {
      const filePath = path.join(__dirname, 'uploads', filename);
      
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`🗑️ Arquivo deletado: ${filename}`);
      }
    }
  } catch (error) {
    console.error(`Erro ao deletar arquivo: ${error.message}`);
  }
};

// --- CONFIGURAÇÃO MULTER (UPLOAD) ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadPath)){
        fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname)); 
  }
});

const upload = multer({ storage: storage });

// Serve a pasta uploads estaticamente
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- MIDDLEWARES DE AUTH ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const verifyAdmin = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, SECRET_KEY, async (err, decoded) => {
    if (err) return res.sendStatus(403);
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user || !user.isAdmin) return res.status(403).json({ error: 'Acesso negado.' });
    req.user = user;
    next();
  });
};

// --- HELPER ID PEDIDO ---
function generateOrderId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '', result2 = '';
  for (let i = 0; i < 4; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
  for (let i = 0; i < 4; i++) result2 += chars.charAt(Math.floor(Math.random() * chars.length));
  return `TR-${result}-${result2}`; 
}

// ==========================================
//           ROTAS DE PRODUTOS
// ==========================================

app.get('/products', async (req, res) => {
  const products = await prisma.product.findMany();
  res.json(products);
});

// CRIAR PRODUTO
app.post('/admin/products', verifyAdmin, upload.fields([
  { name: 'imageFile', maxCount: 1 }, 
  { name: 'modelFile', maxCount: 1 }
]), async (req, res) => {
  try {
    const { name, description, price, category, stock, shippingRules } = req.body;

    let image = req.body.image || ""; 
    if (req.files['imageFile']) {
        image = `${BASE_URL}/uploads/${req.files['imageFile'][0].filename}`;
    }

    let modelUrl = req.body.modelUrl || null;
    if (req.files['modelFile']) {
        modelUrl = `${BASE_URL}/uploads/${req.files['modelFile'][0].filename}`;
    }

    const product = await prisma.product.create({
      data: { 
        name, 
        description, 
        price: Number(price), 
        image, 
        category, 
        stock: Number(stock),
        modelUrl,
        shippingRules 
      }
    });
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao criar produto' });
  }
});

// EDITAR PRODUTO (Com Faxina de Arquivo)
app.put('/admin/products/:id', verifyAdmin, upload.fields([
  { name: 'imageFile', maxCount: 1 }, 
  { name: 'modelFile', maxCount: 1 }
]), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, category, stock, shippingRules, image, modelUrl } = req.body;

    // 1. Busca produto antigo
    const oldProduct = await prisma.product.findUnique({ where: { id: Number(id) } });
    if (!oldProduct) return res.status(404).json({ error: 'Produto não encontrado' });

    const dataToUpdate = { 
        name, 
        description, 
        price: Number(price), 
        category, 
        stock: Number(stock),
        shippingRules
    };

    // 2. Lógica Imagem
    if (req.files && req.files['imageFile']) {
        deleteFileFromUrl(oldProduct.image); // Apaga a velha
        dataToUpdate.image = `${BASE_URL}/uploads/${req.files['imageFile'][0].filename}`;
    } else {
        dataToUpdate.image = image;
    }

    // 3. Lógica Modelo 3D
    if (req.files && req.files['modelFile']) {
        deleteFileFromUrl(oldProduct.modelUrl); // Apaga o velho
        dataToUpdate.modelUrl = `${BASE_URL}/uploads/${req.files['modelFile'][0].filename}`;
    } else {
       if (modelUrl !== undefined) {
          dataToUpdate.modelUrl = modelUrl && modelUrl.trim() !== '' ? modelUrl : null;
       }
    }

    const product = await prisma.product.update({
      where: { id: Number(id) },
      data: dataToUpdate
    });
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao editar produto' });
  }
});

// DELETAR PRODUTO (Com Faxina)
app.delete('/admin/products/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    // 1. Busca para saber o que deletar
    const product = await prisma.product.findUnique({ where: { id: Number(id) } });

    if (product) {
        deleteFileFromUrl(product.image);
        deleteFileFromUrl(product.modelUrl);
    }

    await prisma.product.delete({ where: { id: Number(id) } });
    res.json({ message: 'Produto e arquivos deletados' });
  } catch (error) { 
    console.error(error);
    res.status(500).json({ error: 'Erro ao deletar' }); 
  }
});

// ==========================================
//           OUTRAS ROTAS ADMIN
// ==========================================

app.get('/admin/users', verifyAdmin, async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, isAdmin: true, createdAt: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json(users);
});

app.patch('/admin/users/:id/role', verifyAdmin, async (req, res) => {
  try {
    const { isAdmin } = req.body;
    const user = await prisma.user.update({
      where: { id: Number(req.params.id) },
      data: { isAdmin }
    });
    res.json(user);
  } catch (error) { res.status(500).json({ error: 'Erro role' }); }
});

app.delete('/admin/users/:id', verifyAdmin, async (req, res) => {
  try {
    if (req.user.id === Number(req.params.id)) return res.status(400).json({ error: "Não pode se deletar" });
    await prisma.user.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Deletado' });
  } catch (error) { res.status(500).json({ error: 'Erro delete user' }); }
});

app.get('/admin/stats', verifyAdmin, async (req, res) => {
  try {
    const sales = await prisma.order.aggregate({ _sum: { total: true }, where: { status: 'approved' } });
    const totalOrders = await prisma.order.count();
    const totalUsers = await prisma.user.count();
    const pendingOrders = await prisma.order.count({ where: { status: 'pending' } });
    res.json({ revenue: sales._sum.total || 0, totalOrders, totalUsers, pendingOrders });
  } catch (error) { res.status(500).json({ error: 'Erro stats' }); }
});

app.get('/admin/orders', verifyAdmin, async (req, res) => {
  const orders = await prisma.order.findMany({
    include: { user: { select: { name: true, email: true } }, items: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json(orders);
});

app.patch('/admin/orders/:id/status', verifyAdmin, async (req, res) => {
  try {
    const order = await prisma.order.update({
      where: { id: Number(req.params.id) },
      data: { status: req.body.status }
    });
    res.json(order);
  } catch (error) { res.status(500).json({ error: 'Erro status' }); }
});

// ==========================================
//           ROTAS DE AUTH
// ==========================================

app.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) return res.status(400).json({ error: 'Email já existe' });
    const hashedPassword = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: { name, email, password: hashedPassword, preferences: JSON.stringify({}) }
    });
    res.status(201).json({ message: 'OK' });
  } catch (error) { res.status(500).json({ error: 'Erro register' }); }
});

app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ error: 'Credenciais inválidas.' });
    }
    const token = jwt.sign({ id: user.id, name: user.name }, SECRET_KEY, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin } });
  } catch (error) { res.status(500).json({ error: 'Erro login' }); }
});

// ==========================================
//           CARRINHO E FRETE
// ==========================================

app.post('/cart/sync', authenticateToken, async (req, res) => {
  try {
    const { items } = req.body;
    const userId = req.user.id;
    let cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) cart = await prisma.cart.create({ data: { userId } });
    await prisma.$transaction([
      prisma.cartItem.deleteMany({ where: { cartId: cart.id } }),
      prisma.cartItem.createMany({
        data: items.map(i => ({
          cartId: cart.id, productId: String(i.id), name: i.name, price: Number(i.price),
          quantity: Number(i.quantity), image: i.image || ""
        }))
      })
    ]);
    res.json({ message: 'Sync OK' });
  } catch (error) { res.status(500).json({ error: 'Erro sync' }); }
});

app.get('/cart', authenticateToken, async (req, res) => {
  const userId = req.user.id;
  const cart = await prisma.cart.findUnique({ where: { userId }, include: { items: true } });
  if (!cart) return res.json({ items: [] });
  res.json({ items: cart.items });
});

app.post('/calculate-shipping', async (req, res) => {
  try {
    const { cep, items } = req.body;
    
    // Regra Global: Frete Grátis acima de R$ 300
    const cartTotal = items.reduce((acc, i) => acc + (Number(i.price) * Number(i.quantity)), 0);
    if (cartTotal >= VALOR_FRETE_GRATIS) {
       return res.json({ price: 0, days: 5, type: 'Frete Grátis', isFreeShipping: true });
    }

    const region = getRegionByCEP(cep);
    let maxShippingCost = 0;

    // Busca regras no banco para segurança
    for (const item of items) {
       const product = await prisma.product.findUnique({ where: { id: Number(item.id) } });
       
       let itemShippingCost = 29.90; // Default fallback

       if (product && product.shippingRules) {
           try {
               const rules = JSON.parse(product.shippingRules);
               if (rules[region] && rules[region] !== "") {
                   itemShippingCost = Number(rules[region]);
               } else if (rules['default']) {
                   itemShippingCost = Number(rules['default']);
               }
           } catch(e) { console.error("Erro parse regras", e); }
       }

       if (itemShippingCost > maxShippingCost) {
           maxShippingCost = itemShippingCost;
       }
    }

    res.json({ 
        price: maxShippingCost, 
        days: 7, 
        type: 'Transportadora', 
        isFreeShipping: false 
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro cálculo frete' });
  }
});

// ==========================================
//           ENDEREÇOS E CHECKOUT
// ==========================================

app.get('/addresses', authenticateToken, async (req, res) => {
  const ad = await prisma.address.findMany({ where: { userId: req.user.id } });
  res.json(ad);
});

app.post('/addresses', authenticateToken, async (req, res) => {
  const { street, number, neighborhood, city, state, zip, isDefault } = req.body;
  if (isDefault) await prisma.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
  const ad = await prisma.address.create({
    data: { userId: req.user.id, street, number, neighborhood, city, state, zip, isDefault }
  });
  res.json(ad);
});

app.get('/orders', authenticateToken, async (req, res) => {
  const orders = await prisma.order.findMany({ where: { userId: req.user.id }, include: { items: true }, orderBy: { createdAt: 'desc' } });
  res.json(orders);
});

app.post('/checkout', authenticateToken, async (req, res) => {
  try {
    const { items, shippingCost } = req.body;
    const total = items.reduce((acc, i) => acc + (Number(i.price) * Number(i.quantity)), 0) + Number(shippingCost);
    const displayId = generateOrderId();
    
    const order = await prisma.order.create({
      data: {
        userId: req.user.id, displayId, total, status: 'pending',
        items: { create: items.map(i => ({ productId: String(i.id), name: i.name, price: Number(i.price), quantity: Number(i.quantity), image: i.image })) }
      }
    });

    const mpItems = items.map(i => ({ title: i.name, unit_price: Number(i.price), quantity: Number(i.quantity), currency_id: 'BRL' }));
    if (shippingCost > 0) mpItems.push({ title: 'Frete', unit_price: Number(shippingCost), quantity: 1, currency_id: 'BRL' });

    const preference = new Preference(client);
    const result = await preference.create({
      body: {
        items: mpItems, external_reference: String(order.id),
        back_urls: { success: `${FRONTEND_URL}/sucesso`, failure: `${FRONTEND_URL}/falha`, pending: `${FRONTEND_URL}/pendente` },
        auto_return: "approved"
      }
    });
    res.json({ init_point: result.init_point });
  } catch (error) { 
    console.error(error);
    res.status(500).json({ error: 'Erro checkout' }); 
  }
});

app.post('/orders/check-status', authenticateToken, async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await prisma.order.findUnique({ where: { id: Number(orderId) } });
    if (order.status === 'approved') return res.json({ status: 'approved', displayId: order.displayId });

    const payment = new Payment(client);
    const search = await payment.search({ options: { external_reference: String(orderId) } });
    const approved = search.results && search.results.find(p => p.status === 'approved');

    if (approved) {
      await prisma.order.update({ where: { id: Number(orderId) }, data: { status: 'approved', paymentId: String(approved.id) } });
      try { await prisma.cartItem.deleteMany({ where: { cart: { userId: req.user.id } } }); } catch(e){}
      return res.json({ status: 'approved' });
    }
    res.json({ status: order.status });
  } catch (e) { res.json({ status: 'error' }); }
});

// ==========================================
//           ROTAS DE ORÇAMENTO (QUOTES)
// ==========================================

// Criar novo orçamento (Upload de arquivo opcional)
app.post('/quotes', upload.single('file'), async (req, res) => {
  try {
    const { name, email, whatsapp, description } = req.body;

    let fileUrl = null;
    if (req.file) {
        // Gera a URL completa do arquivo salvo
        fileUrl = `${BASE_URL}/uploads/${req.file.filename}`;
    }

    const quote = await prisma.quote.create({
      data: {
        name,
        email,
        whatsapp,
        description,
        fileUrl
      }
    });

    res.status(201).json(quote);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao enviar orçamento' });
  }
});

// Admin: Listar orçamentos
app.get('/admin/quotes', verifyAdmin, async (req, res) => {
  try {
    const quotes = await prisma.quote.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(quotes);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar orçamentos' });
  }
});

app.listen(PORT, '0.0.0.0', () => { console.log(`🚀 Backend MASTER rodando na ${PORT} (IP: ${MY_IP})`); });