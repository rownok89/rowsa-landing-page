import express, { Request, Response, NextFunction } from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import nodemailer from "nodemailer";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

// Persistent JSON Database path
const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

// Default initial data
const defaultData = {
  theme: {
    logoUrl: "",
    primaryColor: "#059669",
    primaryDark: "#022c22",
    accentColor: "#d97706",
    lightBg: "#f0fdf4",
  },
  hero: {
    heading: "১০০% অর্গানিক ও কেমিক্যাল-মুক্ত প্রাকৃতিক রূপচর্চার বিশ্বস্ত ঠিকানা",
    subheading: "রৌসা অর্গানিক শপের সম্পূর্ণ প্রাকৃতিক উপাদান থেকে তৈরি আই প্যাক ও অর্গানিক প্রোডাক্টের মাধ্যমে আপনার ত্বক ও চুলের নিন সেরা যত্ন। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।",
    ctaText: "প্রোডাক্টস দেখুন",
    heroImage: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=1000",
  },
  products: [
    {
      id: "product-1",
      name: "রৌসা অর্গানিক হারবাল আই প্যাক (Eye Pack)",
      price: 490,
      originalPrice: 650,
      description: "চোখের নিচের কালো দাগ, ফোলা ভাব এবং ক্লান্তি দূর করতে শতভাগ কার্যকরী প্রাকৃতিক অর্গানিক আই প্যাক।",
      image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=800",
      inStock: true,
      badge: "বেস্ট সেলার",
      category: "Eye Care",
    },
    {
      id: "product-2",
      name: "অর্গানিক নিম ও অ্যালোভেরা ফেসওয়াশ",
      price: 380,
      originalPrice: 500,
      description: "ব্রণ ও তৈলাক্ত ভাব দূর করে ত্বককে গভীর থেকে পরিষ্কার ও উজ্জ্বল করে তোলে।",
      image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=800",
      inStock: true,
      badge: "হট ডিল",
      category: "Face Care",
    },
    {
      id: "product-3",
      name: "রৌসা স্পেশাল গ্রোথ হেয়ার অয়েল",
      price: 650,
      originalPrice: 850,
      description: "চুল পড়া বন্ধ করে নতুন চুল গজাতে সাহায্য করে এবং চুলকে করে ঘন ও মসৃণ।",
      image: "https://images.unsplash.com/photo-1608248597262-8381696f019f?auto=format&fit=crop&q=80&w=800",
      inStock: true,
      badge: "জনপ্রিয়",
      category: "Hair Care",
    },
    {
      id: "product-4",
      name: "পিওর অর্গানিক রোজ ওয়াটার টোনার",
      price: 290,
      originalPrice: 390,
      description: "ত্বকের পিএইচ লেভেল ঠিক রাখে, পোরস ছোট করে এবং ত্বককে তাৎক্ষণিক সতেজতা দেয়।",
      image: "https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&q=80&w=800",
      inStock: true,
      badge: "১০০% ন্যাচারাল",
      category: "Skin Care",
    },
    {
      id: "product-5",
      name: "কুঙ্কুমাদি ব্রাইটনিং গ্লো সিরাম",
      price: 750,
      originalPrice: 990,
      description: "ত্বকের মেছতা, কালচে দাগ দূর করে প্রাকৃতিক গ্লো ফিরিয়ে আনে।",
      image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=800",
      inStock: true,
      badge: "অর্গানিক গ্লো",
      category: "Skin Care",
    },
    {
      id: "product-bundle-1",
      name: "Hair & Face Raw Essentials",
      price: 270,
      originalPrice: 350,
      description: "একই সাথে চুল ও ত্বকের যত্নে ১০০% অর্গানিক কাঁচা উপাদানের কাস্টমাইজড কম্বো প্যাক। আপনার পছন্দমতো উপাদান বেছে নিয়ে কাস্টমাইজ করুন।",
      image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=800",
      inStock: true,
      badge: "কাস্টমাইজড কম্বো",
      category: "Raw Essentials",
      isBundle: true,
      subProducts: [
        { id: "sp-1", name: "মুলতানি মাটি পাউডার (100g)", price: 150, inStock: true },
        { id: "sp-2", name: "অর্গানিক নিম পাউডার (100g)", price: 120, inStock: true },
        { id: "sp-3", name: "কাস্তুরি হলুদ গুঁড়া (50g)", price: 180, inStock: true },
        { id: "sp-4", name: "আমলকী ও শিকাকাই পাউডার (100g)", price: 200, inStock: true }
      ]
    },
  ],
  whyChooseUs: [
    {
      id: "w1",
      iconName: "Leaf",
      title: "১০০% ন্যাচারাল ও অর্গানিক",
      description: "সম্পূর্ণ কেমিক্যাল, প্যারাবেন ও প্রিজারভেটিভ মুক্ত শতভাগ প্রাকৃতিক উপাদান।",
    },
    {
      id: "w2",
      iconName: "Truck",
      title: "সারা বাংলাদেশে ক্যাশ অন ডেলিভারি",
      description: "প্রোডাক্ট হাতে পেয়ে দেখে তারপর মূল্য পরিশোধ করার সুবিধা।",
    },
    {
      id: "w3",
      iconName: "ShieldCheck",
      title: "বিশেষজ্ঞ দ্বারা পরীক্ষিত",
      description: "সংবেদনশীল ত্বকের জন্য নিরাপদ, কার্যকর ও প্বার্শপ্রতিক্রিয়ামুক্ত।",
    },
    {
      id: "w4",
      iconName: "Clock",
      title: "দ্রুততম হোম ডেলিভারি",
      description: "ঢাকার ভেতরে ২৪-৪৮ ঘণ্টা এবং ঢাকার বাইরে ২-৩ কার্যদিবসে ডেলিভারি।",
    },
  ],
  testimonials: [
    {
      id: "t1",
      name: "শামীমা আক্তার",
      location: "মিরপুর, ঢাকা",
      rating: 5,
      text: "আই প্যাকটা মাত্র ১ সপ্তাহ ব্যবহার করে চোখের নিচের কালো দাগ ও ফোলা ভাব অনেক কমে গেছে! রৌসা অর্গানিক শপকে অনেক ধন্যবাদ।",
    },
    {
      id: "t2",
      name: "তানজিনা রহমান",
      location: "জিইসি, চট্টগ্রাম",
      rating: 5,
      text: "হেয়ার অয়েল আর ফেসওয়াশ দুটোই অসাধারণ কাজ করেছে। সম্পূর্ণ কেমিক্যাল ফ্রি আসল অর্গানিক প্রোডাক্ট।",
    },
    {
      id: "t3",
      name: "নাসরিন সুলতানা",
      location: "জিন্দাবাজার, সিলেট",
      rating: 5,
      text: "ডেলিভারি খুব দ্রুত পেয়েছি। প্যাকেজিং সুন্দর ছিল এবং প্রোডাক্ট ব্যবহার করে খুব ভালো স্কিন গ্লো পাচ্ছি।",
    },
  ],
  contact: {
    phone: "01700-000000",
    email: "rowsaorganic@gmail.com",
    whatsapp: "8801700000000",
    address: "মিরপুর ۱۰, ঢাকা, বাংলাদেশ",
    facebook: "https://facebook.com/rowsaorganic",
    instagram: "https://instagram.com/rowsaorganic",
  },
  music: {
    enabled: true,
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=meditation-relaxing-music-112328.mp3",
    volume: 0.4,
  },
  orders: [],
};

// Ensure DB directory and file exist
function getDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), "utf-8");
    return defaultData;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    const data = JSON.parse(raw);
    const db = { ...defaultData, ...data };
    return db;
  } catch (e) {
    console.error("Error reading db.json, writing defaults", e);
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), "utf-8");
    return defaultData;
  }
}

function saveDb(data: any) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
}

// Simple Admin Authentication Helper
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "rowsa123";
const AUTH_TOKEN = "rowsa_admin_token_secure_key_2026";

function authenticateAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader === `Bearer ${AUTH_TOKEN}`) {
    return next();
  }
  res.status(401).json({ error: "Unauthorized access" });
}

// API Routes

// Public: Get site data
app.get("/api/data", (req, res) => {
  const db = getDb();
  const { orders, ...publicData } = db;
  res.json(publicData);
});

// Admin Auth Login
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  const configuredPassword = process.env.ADMIN_PASSWORD || "rowsa123";

  if (password === configuredPassword) {
    res.json({ success: true, token: AUTH_TOKEN });
  } else {
    res.status(400).json({ success: false, error: "ভুল পাসওয়ার্ড! আবার চেষ্টা করুন।" });
  }
});

// Admin Auth Verify
app.get("/api/auth/verify", authenticateAdmin, (req, res) => {
  res.json({ success: true });
});

// Admin: Save Theme / Branding
app.post("/api/theme", authenticateAdmin, (req, res) => {
  const db = getDb();
  db.theme = {
    ...db.theme,
    ...req.body,
  };
  saveDb(db);
  res.json({ success: true, theme: db.theme, message: "ব্র্যান্ডিং ও থিম কালার সফলভাবে আপডেট করা হয়েছে।" });
});

// Admin: Save Background Music Settings
app.post("/api/music", authenticateAdmin, (req, res) => {
  const db = getDb();
  db.music = {
    ...db.music,
    ...req.body,
  };
  saveDb(db);
  res.json({ success: true, music: db.music, message: "ব্যাকগ্রাউন্ড মিউজিক সেটিং সফলভাবে আপডেট করা হয়েছে।" });
});

// Admin: Save Full Site Settings (Hero, WhyChooseUs, Contact, Theme, Music)
app.post("/api/content", authenticateAdmin, (req, res) => {
  const db = getDb();
  const { hero, whyChooseUs, contact, theme, music } = req.body;
  if (hero) db.hero = hero;
  if (whyChooseUs) db.whyChooseUs = whyChooseUs;
  if (contact) db.contact = contact;
  if (theme) db.theme = theme;
  if (music) db.music = music;
  saveDb(db);
  res.json({ success: true, message: "সাইট কন্টেন্ট সফলভাবে আপডেট করা হয়েছে।" });
});

// Admin: Products CRUD
app.post("/api/products", authenticateAdmin, (req, res) => {
  const db = getDb();
  const newProduct = {
    id: `product-${Date.now()}`,
    name: req.body.name || "নতুন প্রোডাক্ট",
    price: Number(req.body.price) || 0,
    originalPrice: req.body.originalPrice ? Number(req.body.originalPrice) : undefined,
    description: req.body.description || "",
    image: req.body.image || "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=800",
    inStock: req.body.inStock !== false,
    badge: req.body.badge || "",
    category: req.body.category || "General",
    isBundle: Boolean(req.body.isBundle),
    subProducts: Array.isArray(req.body.subProducts) ? req.body.subProducts : [],
  };
  db.products.push(newProduct);
  saveDb(db);
  res.json({ success: true, product: newProduct });
});

app.put("/api/products/:id", authenticateAdmin, (req, res) => {
  const db = getDb();
  const targetId = String(req.params.id);
  const index = db.products.findIndex((p: any) => String(p.id) === targetId);
  if (index === -1) {
    return res.status(404).json({ error: "Product not found" });
  }
  db.products[index] = {
    ...db.products[index],
    ...req.body,
    price: Number(req.body.price),
    originalPrice: req.body.originalPrice ? Number(req.body.originalPrice) : undefined,
    isBundle: req.body.isBundle !== undefined ? Boolean(req.body.isBundle) : db.products[index].isBundle,
    subProducts: Array.isArray(req.body.subProducts) ? req.body.subProducts : db.products[index].subProducts,
  };
  saveDb(db);
  res.json({ success: true, product: db.products[index] });
});

app.delete("/api/products/:id", authenticateAdmin, (req, res) => {
  const db = getDb();
  const targetId = String(req.params.id);
  const initialLength = db.products.length;
  db.products = db.products.filter((p: any) => String(p.id) !== targetId);
  saveDb(db);
  res.json({ success: true, removedCount: initialLength - db.products.length });
});

// Admin: Testimonials CRUD
app.post("/api/testimonials", authenticateAdmin, (req, res) => {
  const db = getDb();
  const newTestimonial = {
    id: `t-${Date.now()}`,
    name: req.body.name || "কাস্টমার নাম",
    location: req.body.location || "ঢাকা",
    rating: Number(req.body.rating) || 5,
    text: req.body.text || "",
  };
  db.testimonials.push(newTestimonial);
  saveDb(db);
  res.json({ success: true, testimonial: newTestimonial });
});

app.put("/api/testimonials/:id", authenticateAdmin, (req, res) => {
  const db = getDb();
  const targetId = String(req.params.id);
  const index = db.testimonials.findIndex((t: any) => String(t.id) === targetId);
  if (index === -1) return res.status(404).json({ error: "Not found" });
  db.testimonials[index] = { ...db.testimonials[index], ...req.body };
  saveDb(db);
  res.json({ success: true, testimonial: db.testimonials[index] });
});

app.delete("/api/testimonials/:id", authenticateAdmin, (req, res) => {
  const db = getDb();
  const targetId = String(req.params.id);
  db.testimonials = db.testimonials.filter((t: any) => String(t.id) !== targetId);
  saveDb(db);
  res.json({ success: true });
});

// Public: Place Order Endpoint
app.post("/api/orders", async (req, res) => {
  const db = getDb();
  const {
    customerName,
    phone,
    district,
    thana,
    fullAddress,
    deliveryArea,
    productId,
    quantity,
    customProductName,
    customProductPrice,
  } = req.body;

  if (!customerName || !phone || !fullAddress || !productId) {
    return res.status(400).json({ error: "সকল প্রয়োজনীয় তথ্য পূরণ করুন।" });
  }

  const product = db.products.find((p: any) => String(p.id) === String(productId));
  if (!product && !customProductName) {
    return res.status(400).json({ error: "প্রোডাক্ট টি পাওয়া যায়নি।" });
  }

  const finalName = customProductName || (product ? product.name : "প্রোডাক্ট");
  const finalPrice = customProductPrice !== undefined ? Number(customProductPrice) : (product ? product.price : 0);

  const qty = Number(quantity) || 1;
  const deliveryFee = deliveryArea === "rangpur" ? 80 : deliveryArea === "inside_dhaka" ? 120 : 150;
  const totalAmount = finalPrice * qty + deliveryFee;

  const newOrder = {
    id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
    customerName,
    phone,
    district: district || "",
    thana: thana || "",
    fullAddress,
    deliveryArea,
    deliveryFee,
    productId: productId,
    productName: finalName,
    productPrice: finalPrice,
    quantity: qty,
    totalAmount,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  db.orders.unshift(newOrder);
  saveDb(db);

  // Background Admin Notification Logic (Automatic WhatsApp Gateway or Email notification to shop owner)
  const targetWhatsappNumber = process.env.WHATSAPP_NUMBER || db.contact?.whatsapp || "8801700000000";
  const cleanAdminPhone = targetWhatsappNumber.replace(/[^0-9]/g, "");

  const deliveryLabel = deliveryArea === 'rangpur' ? 'রংপুরের ভেতরে' : deliveryArea === 'inside_dhaka' ? 'ঢাকার ভেতরে' : 'সারাদেশে (অন্যান্য জেলা)';

  const waNotificationText = `*নতুন অর্ডার বিজ্ঞপ্তি - Rowsa Organic Shop*\n` +
    `---------------------------------\n` +
    `*অর্ডার আইডি:* ${newOrder.id}\n` +
    `*গ্রাহকের নাম:* ${customerName}\n` +
    `*ফোন নম্বর:* ${phone}\n` +
    `*প্রোডাক্ট:* ${finalName}\n` +
    `*পরিমাণ:* ${qty} টি\n` +
    `*প্রোডাক্ট মূল্য:* ৳${finalPrice * qty}\n` +
    `*ডেলিভারি চার্জ:* ৳${deliveryFee} (${deliveryLabel})\n` +
    `*সর্বমোট:* ৳${totalAmount}\n` +
    `*ঠিকানা:* ${fullAddress}${thana ? ', ' + thana : ''}${district ? ', ' + district : ''}\n` +
    `*সময়:* ${new Date(newOrder.createdAt).toLocaleString("bn-BD")}\n` +
    `---------------------------------`;

  // Automatic Background WhatsApp API Gateway Call (if WHATSAPP_GATEWAY_URL or WHATSAPP_API_KEY is configured in server env)
  if (process.env.WHATSAPP_GATEWAY_URL) {
    try {
      fetch(process.env.WHATSAPP_GATEWAY_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.WHATSAPP_API_KEY ? { "Authorization": `Bearer ${process.env.WHATSAPP_API_KEY}` } : {}),
        },
        body: JSON.stringify({
          to: cleanAdminPhone,
          phone: cleanAdminPhone,
          message: waNotificationText,
          text: waNotificationText,
          order: newOrder,
        }),
      }).catch((e) => console.error("Automated WhatsApp notification error:", e));
    } catch (e) {
      console.error("Failed to trigger automatic WhatsApp notification:", e);
    }
  } else {
    console.log(`[ORDER CREATED] Order ${newOrder.id} saved to DB. Admin WhatsApp Notification payload prepared for ${cleanAdminPhone}.`);
  }

  // Email Notification if Nodemailer is configured
  const notificationEmail = process.env.NOTIFICATION_EMAIL || db.contact?.email;
  const gmailUser = process.env.GMAIL_USER;
  const gmailPass = process.env.GMAIL_PASS;

  if (gmailUser && gmailPass) {
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });

      const mailOptions = {
        from: `"Rowsa Organic Shop" <${gmailUser}>`,
        to: notificationEmail,
        subject: `[নতুন অর্ডার] ${newOrder.id} - ${customerName}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
            <h2 style="color: #2e7d32; border-bottom: 2px solid #2e7d32; padding-bottom: 8px;">রৌসা অর্গানিক শপ - নতুন অর্ডার</h2>
            <p><strong>অর্ডার আইডি:</strong> ${newOrder.id}</p>
            <p><strong>গ্রাহকের নাম:</strong> ${customerName}</p>
            <p><strong>মোবাইল নম্বর:</strong> ${phone}</p>
            <p><strong>ঠিকানা:</strong> ${fullAddress}, ${thana}, ${district}</p>
            <hr />
            <p><strong>প্রোডাক্ট:</strong> ${finalName}</p>
            <p><strong>পরিমাণ:</strong> ${qty} টি</p>
            <p><strong>প্রোডাক্ট মোট:</strong> ৳${finalPrice * qty}</p>
            <p><strong>ডেলিভারি চার্জ:</strong> ৳${deliveryFee} (${deliveryArea})</p>
            <h3 style="color: #1b5e20;">সর্বমোট মূল্য: ৳${totalAmount}</h3>
            <p style="font-size: 12px; color: #757575;">অর্ডারের সময়: ${new Date(newOrder.createdAt).toLocaleString("bn-BD")}</p>
          </div>
        `,
      };

      transporter.sendMail(mailOptions, (err) => {
        if (err) console.error("Email notification error:", err);
      });
    } catch (e) {
      console.error("Nodemailer transport error:", e);
    }
  }

  res.json({
    success: true,
    order: newOrder,
    message: "আপনার অর্ডারটি সফলভাবে গৃহীত হয়েছে!",
  });
});

// Admin: Get all orders
app.get("/api/orders", authenticateAdmin, (req, res) => {
  const db = getDb();
  res.json(db.orders || []);
});

// Admin: Update order status
app.put("/api/orders/:id/status", authenticateAdmin, (req, res) => {
  const db = getDb();
  const order = db.orders.find((o: any) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  order.status = req.body.status;
  saveDb(db);
  res.json({ success: true, order });
});

// Admin: Delete order
app.delete("/api/orders/:id", authenticateAdmin, (req, res) => {
  const db = getDb();
  const targetId = String(req.params.id);
  db.orders = (db.orders || []).filter((o: any) => String(o.id) !== targetId);
  saveDb(db);
  res.json({ success: true });
});

// Start Express and Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
