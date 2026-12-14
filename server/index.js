import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import dns from 'dns';
import crypto from 'crypto';
import multer from 'multer';
import Stripe from 'stripe';
import { v2 as cloudinary } from 'cloudinary';
import { ProductModel, OrderModel, RfqModel, ChatModel, UserModel } from './models.js';

dns.setServers(['8.8.8.8', '1.1.1.1']);
dotenv.config();

const app = express();
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({ storage: multer.memoryStorage() });
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = stored.split(':');
  const hash = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  return crypto.timingSafeEqual(hash, keyBuf);
}

async function seedDefaultAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@lfmsolutions.co.mz';
  const adminPassword = process.env.ADMIN_PASSWORD || '@LfmAdmin123@';
  const existing = await UserModel.findOne({ email: adminEmail });
  if (!existing) {
    await UserModel.create({
      name: 'Administrador LFM Solutions',
      email: adminEmail,
      passwordHash: hashPassword(adminPassword),
      role: 'admin',
    });
    console.log(`Conta Admin criada no MongoDB: ${adminEmail}`);
  }
}

// Auth Routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await UserModel.findOne({ email: String(email).toLowerCase().trim() });
    if (!user || !verifyPassword(String(password), user.passwordHash)) {
      return res.status(401).json({ error: 'Email ou senha inválidos' });
    }
    res.json({
      user: { name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const normalized = String(email).toLowerCase().trim();
    const exists = await UserModel.findOne({ email: normalized });
    if (exists) {
      return res.status(400).json({ error: 'Este email já está registado' });
    }
    const user = await UserModel.create({
      name: name || 'Importador MZ',
      email: normalized,
      passwordHash: hashPassword(String(password)),
      role: 'buyer',
    });
    res.status(201).json({
      user: { name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Root & Health Check
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'LFM Solutions API' });
});

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    dbName: mongoose.connection.name,
    cloudinaryCloud: process.env.CLOUDINARY_CLOUD_NAME,
  });
});

// Upload image to Cloudinary
app.post('/api/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhuma imagem enviada' });
    }
    const base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    const result = await cloudinary.uploader.upload(base64, {
      folder: 'lfm-solutions',
      resource_type: 'image',
    });
    res.json({ url: result.secure_url, publicId: result.public_id });
  } catch (err) {
    console.error('Cloudinary upload error:', err);
    res.status(500).json({ error: 'Falha ao carregar imagem no Cloudinary' });
  }
});

// Products CRUD
app.get('/api/products', async (req, res) => {
  try {
    const products = await ProductModel.find().sort({ createdAt: -1 }).lean();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const product = await ProductModel.create({
      ...req.body,
      id: req.body.id || `prod-${Date.now()}`,
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const updated = await ProductModel.findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body },
      { new: true }
    ).lean();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/products/seed', async (req, res) => {
  try {
    const count = await ProductModel.countDocuments();
    if (count === 0 && Array.isArray(req.body.products)) {
      await ProductModel.insertMany(req.body.products);
    }
    const products = await ProductModel.find().sort({ createdAt: -1 }).lean();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    await ProductModel.findOneAndDelete({ id: req.params.id });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Orders
app.get('/api/orders', async (req, res) => {
  try {
    const filter = req.query.email
      ? { userEmail: String(req.query.email).toLowerCase().trim() }
      : {};
    const orders = await OrderModel.find(filter).sort({ createdAt: -1 }).lean();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const order = await OrderModel.create(req.body);
    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/orders/:id', async (req, res) => {
  try {
    const updated = await OrderModel.findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body },
      { new: true }
    ).lean();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/orders/:id', async (req, res) => {
  try {
    await OrderModel.findOneAndDelete({ id: req.params.id });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Stripe Checkout Session
app.post('/api/payments/stripe/create-checkout-session', async (req, res) => {
  try {
    if (!stripe) {
      return res.status(400).json({
        error: 'STRIPE_SECRET_KEY não configurada no servidor (Render / .env).',
      });
    }
    const { items, freightMzn, userEmail, port, eta, originUrl } = req.body;
    const orderId = `SOL-MZ-${Math.floor(10000 + Math.random() * 89999)}`;
    const MZN_PER_USD = 63.9;

    const lineItems = (items || []).map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: String(item.title).slice(0, 120),
          images: item.image ? [item.image] : [],
        },
        unit_amount: Math.max(50, Math.round((Number(item.unitPriceMzn) / MZN_PER_USD) * 100)),
      },
      quantity: Number(item.qty) || 1,
    }));

    if (Number(freightMzn) > 0) {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: `Frete & Consolidação (${port || 'Porto de Maputo'})`,
          },
          unit_amount: Math.max(50, Math.round((Number(freightMzn) / MZN_PER_USD) * 100)),
        },
        quantity: 1,
      });
    }

    const baseRedirect = originUrl || process.env.FRONTEND_URL || 'http://localhost:5173';
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: userEmail || undefined,
      line_items: lineItems,
      success_url: `${baseRedirect}/?stripe_status=success&order_id=${orderId}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseRedirect}/?stripe_status=cancelled`,
      metadata: { orderId },
    });

    const totalMzn =
      (items || []).reduce((acc, i) => acc + Number(i.unitPriceMzn) * Number(i.qty), 0) +
      Number(freightMzn || 0);

    await OrderModel.create({
      id: orderId,
      userEmail: userEmail || '',
      date: new Date().toLocaleDateString('pt-MZ'),
      items: (items || []).map((i) => ({
        title: i.title,
        qty: i.qty,
        priceMzn: i.unitPriceMzn,
        image: i.image,
      })),
      totalMzn,
      status: 'Aguardando Pagamento',
      paymentMethod: 'Cartão Visa / Mastercard (Stripe)',
      paymentStatus: 'Aguardando Confirmação',
      stripeSessionId: session.id,
      trackingCode: `SOL-${Math.floor(100000 + Math.random() * 899999)}`,
      port: port || 'Porto de Maputo',
      eta: eta || '28-35 dias',
    });

    res.json({ url: session.url, orderId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/payments/stripe/confirm', async (req, res) => {
  try {
    const { orderId, sessionId } = req.body;
    if (stripe && sessionId) {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      if (session.payment_status === 'paid') {
        const updated = await OrderModel.findOneAndUpdate(
          { id: orderId },
          {
            $set: {
              paymentStatus: 'Pago (Stripe)',
              status: 'Em Trânsito Marítimo',
            },
          },
          { new: true }
        ).lean();
        return res.json({ paid: true, order: updated });
      }
    }
    res.json({ paid: false });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Helper: normalize MZ phone to 258XXXXXXXXX
function formatMzPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('258')) return digits;
  return `258${digits}`;
}

// Helper: generate Vodacom M-Pesa RSA Bearer Token
function buildMpesaBearerToken(apiKey, publicKeyPem) {
  const formattedPem = publicKeyPem.includes('BEGIN PUBLIC KEY')
    ? publicKeyPem
    : `-----BEGIN PUBLIC KEY-----\n${publicKeyPem}\n-----END PUBLIC KEY-----`;
  const encrypted = crypto.publicEncrypt(
    { key: formattedPem, padding: crypto.constants.RSA_PKCS1_PADDING },
    Buffer.from(apiKey, 'utf8')
  );
  return encrypted.toString('base64');
}

// M-Pesa C2B (Vodacom MZ)
app.post('/api/payments/mpesa/c2b', async (req, res) => {
  try {
    const { phone, totalMzn, items, userEmail, port, eta } = req.body;
    const msisdn = formatMzPhone(phone);
    const orderId = `SOL-MZ-${Math.floor(10000 + Math.random() * 89999)}`;
    const txRef = `MPESA${Date.now()}`.slice(0, 20);

    const apiKey = process.env.MPESA_API_KEY;
    const publicKey = process.env.MPESA_PUBLIC_KEY;
    const spCode = process.env.MPESA_SERVICE_PROVIDER_CODE;
    const baseUrl = (process.env.MPESA_BASE_URL || 'https://api.sandbox.vm.co.mz:18352').replace(/\/$/, '');

    let paymentStatus = 'Aguardando Confirmação';
    let mode = 'pending_config';
    let gatewayMessage =
      'Pedido registado! Adicione MPESA_API_KEY, MPESA_PUBLIC_KEY e MPESA_SERVICE_PROVIDER_CODE no Render para débito USSD automático.';

    if (apiKey && publicKey && spCode) {
      const token = buildMpesaBearerToken(apiKey, publicKey);
      const mpesaRes = await fetch(`${baseUrl}/ipg/v1x/c2bPayment/singleStage/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          Origin: '*',
        },
        body: JSON.stringify({
          input_TransactionReference: txRef,
          input_CustomerMSISDN: msisdn,
          input_Amount: Number(totalMzn).toFixed(2),
          input_ThirdPartyReference: orderId,
          input_ServiceProviderCode: spCode,
        }),
      });
      const mpesaData = await mpesaRes.json().catch(() => ({}));
      if (mpesaRes.ok && (mpesaData.output_ResponseCode === 'INS-0' || mpesaData.output_TransactionID)) {
        paymentStatus = 'Pago (M-Pesa/e-Mola)';
        mode = 'live';
        gatewayMessage = `Pagamento M-Pesa confirmado (${mpesaData.output_TransactionID || txRef}).`;
      } else {
        return res.status(400).json({
          error: mpesaData.output_ResponseDesc || 'Pagamento M-Pesa não confirmado pelo cliente.',
        });
      }
    }

    const order = await OrderModel.create({
      id: orderId,
      userEmail: userEmail || '',
      date: new Date().toLocaleDateString('pt-MZ'),
      items: (items || []).map((i) => ({
        title: i.title,
        qty: i.qty,
        priceMzn: i.unitPriceMzn,
        image: i.image,
      })),
      totalMzn: Number(totalMzn),
      status: paymentStatus === 'Pago (M-Pesa/e-Mola)' ? 'Em Trânsito Marítimo' : 'Aguardando Pagamento',
      paymentMethod: `M-Pesa (${msisdn})`,
      paymentStatus,
      trackingCode: `SOL-${Math.floor(100000 + Math.random() * 899999)}`,
      port: port || 'Porto de Maputo',
      eta: eta || '28-35 dias',
    });

    res.json({ ok: true, mode, message: gatewayMessage, order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// e-Mola C2B (Movitel MZ)
app.post('/api/payments/emola/c2b', async (req, res) => {
  try {
    const { phone, totalMzn, items, userEmail, port, eta } = req.body;
    const msisdn = formatMzPhone(phone);
    const orderId = `SOL-MZ-${Math.floor(10000 + Math.random() * 89999)}`;
    const txRef = `EMOLA${Date.now()}`.slice(0, 20);

    const apiKey = process.env.EMOLA_API_KEY;
    const partnerCode = process.env.EMOLA_PARTNER_CODE;
    const baseUrl = (process.env.EMOLA_BASE_URL || '').replace(/\/$/, '');

    let paymentStatus = 'Aguardando Confirmação';
    let mode = 'pending_config';
    let gatewayMessage =
      'Pedido registado! Adicione EMOLA_API_KEY, EMOLA_PARTNER_CODE e EMOLA_BASE_URL no Render para débito e-Mola automático.';

    if (apiKey && partnerCode && baseUrl) {
      const emolaRes = await fetch(`${baseUrl}/c2b`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
        },
        body: JSON.stringify({
          partnerCode,
          msisdn,
          amount: Math.round(Number(totalMzn)),
          reference: orderId,
          transactionId: txRef,
        }),
      });
      const emolaData = await emolaRes.json().catch(() => ({}));
      if (emolaRes.ok) {
        paymentStatus = 'Pago (M-Pesa/e-Mola)';
        mode = 'live';
        gatewayMessage = `Pagamento e-Mola confirmado (${emolaData.transactionId || txRef}).`;
      } else {
        return res.status(400).json({
          error: emolaData.message || 'Pagamento e-Mola não confirmado pelo cliente.',
        });
      }
    }

    const order = await OrderModel.create({
      id: orderId,
      userEmail: userEmail || '',
      date: new Date().toLocaleDateString('pt-MZ'),
      items: (items || []).map((i) => ({
        title: i.title,
        qty: i.qty,
        priceMzn: i.unitPriceMzn,
        image: i.image,
      })),
      totalMzn: Number(totalMzn),
      status: paymentStatus === 'Pago (M-Pesa/e-Mola)' ? 'Em Trânsito Marítimo' : 'Aguardando Pagamento',
      paymentMethod: `e-Mola (${msisdn})`,
      paymentStatus,
      trackingCode: `SOL-${Math.floor(100000 + Math.random() * 899999)}`,
      port: port || 'Porto de Maputo',
      eta: eta || '28-35 dias',
    });

    res.json({ ok: true, mode, message: gatewayMessage, order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// RFQs
app.get('/api/rfqs', async (req, res) => {
  try {
    const filter = req.query.email
      ? { userEmail: String(req.query.email).toLowerCase().trim() }
      : {};
    const rfqs = await RfqModel.find(filter).sort({ createdAt: -1 }).lean();
    res.json(
      rfqs.map((r) => ({
        ...r,
        createdAt: r.createdAtLabel || 'Recente',
      }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/rfqs', async (req, res) => {
  try {
    const rfq = await RfqModel.create({
      ...req.body,
      createdAtLabel: req.body.createdAt || 'Agora mesmo',
    });
    res.status(201).json(rfq);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/rfqs/:id', async (req, res) => {
  try {
    const updated = await RfqModel.findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body },
      { new: true }
    ).lean();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/rfqs/:id', async (req, res) => {
  try {
    await RfqModel.findOneAndDelete({ id: req.params.id });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Users CRUD (Admin)
app.get('/api/users', async (req, res) => {
  try {
    const users = await UserModel.find({}, { passwordHash: 0 }).sort({ createdAt: -1 }).lean();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/users/:id', async (req, res) => {
  try {
    const updated = await UserModel.findByIdAndUpdate(
      req.params.id,
      { $set: { role: req.body.role, name: req.body.name } },
      { new: true, projection: { passwordHash: 0 } }
    ).lean();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    await UserModel.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Chats
app.get('/api/chats', async (req, res) => {
  try {
    const chats = await ChatModel.find().sort({ updatedAt: -1 }).lean();
    res.json(chats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/chats/:id/messages', async (req, res) => {
  try {
    const { sender, text, time } = req.body;
    const chat = await ChatModel.findOneAndUpdate(
      { id: req.params.id },
      {
        $push: {
          messages: { id: `m-${Date.now()}`, sender, text, time: time || 'Agora' },
        },
        $set: { unread: 0 },
      },
      { new: true, upsert: true }
    );
    res.json(chat);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB conectado com sucesso!');
    await seedDefaultAdmin();
    app.listen(PORT, () => {
      console.log(`API LFM Solutions rodando em http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Erro ao conectar ao MongoDB:', err.message);
    process.exit(1);
  });
