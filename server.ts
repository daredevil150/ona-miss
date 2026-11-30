import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

interface CustomerRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  defaultLocation: string;
  passwordHash: string;
  createdAt: string;
}

interface SessionRecord {
  token: string;
  customerId: string;
  createdAt: string;
}

interface StoreShape {
  about: Record<string, unknown>;
  menu: Array<Record<string, unknown> & { id: string }>;
  gallery: Array<Record<string, unknown> & { id: string }>;
  testimonials: Array<Record<string, unknown> & { id: string }>;
  bookings: Array<Record<string, unknown> & { id: string }>;
  customers?: CustomerRecord[];
  sessions?: SessionRecord[];
}

const INITIAL_STORE: StoreShape = {
  about: {
    chefName: 'Miss Ona',
    tagline: 'Private Chef & Bespoke Event Culinary Director',
    introduction:
      'Miss Ona Cooking Services brings the warmth of refined Ghanaian hospitality and the precision of contemporary fine dining into private homes and celebrated event spaces.',
    biography:
      'Founded with a singular devotion to honest ingredients, layered spice, and unhurried hospitality, Miss Ona works closely with families, hosts, and corporate planners to craft menus that feel deeply personal. Whether preparing nourishing weekly meals in a family kitchen or orchestrating multi-course receptions, every dish is prepared fresh from scratch with meticulous care.',
    passionForCooking:
      'Cooking, for Miss Ona, begins long before the stove is lit—at morning market stalls selecting vibrant produce, aromatic whole spices, and sustainably sourced seafood. Every plate is treated as an act of care, honoring cherished culinary heritage while welcoming modern presentation.',
    culinaryPhilosophy:
      'Respect the ingredient, balance heat with warmth, and never compromise on presentation. A memorable meal should allow the host to be completely present with their guests while every culinary detail unfolds seamlessly behind the scenes.',
    personalMessage:
      '“When you invite me into your kitchen or entrust me with your family’s celebration, you are sharing a milestone. My promise is simple: thoughtful preparation, luminous flavor, and calm, gracious service from the first course to the final toast.”',
    specialties: [
      'Private In-Home Dining & Bespoke Tasting Menus',
      'Authentic Ghanaian Heritage Cuisine',
      'Continental Fine Dining & Seafood',
      'Weddings, Traditional Engagements & Dignified Gatherings',
      'Executive & Family Weekly Meal Preparation',
    ],
    yearsExperience: '',
    qualifications: '',
    awards: '',
    portraitUrl: '/src/assets/images/chef_miss_ona_portrait_1795999081866.jpg',
    contactPhone: '+233 00 000 0000 (Sample — Editable)',
    contactEmail: 'bookings@missonacooking.com',
    serviceLocation: 'Accra, East Legon, Cantonments & Destination Events',
    consultationHours: 'Monday – Saturday · 9:00 AM – 6:00 PM',
  },
  menu: [
    {
      id: 'menu-1',
      name: 'Smoky Party Jollof & Chargrilled Chicken',
      description:
        'Long-grain jasmine rice slow-simmered in a roasted tomato, ginger, and scotch bonnet reduction, paired with herb-marinated chargrilled chicken, caramelized kelewele, and house shito.',
      priceGhs: 185,
      isSamplePrice: true,
      category: 'Ghanaian Dishes',
      availability: 'Available',
      imageUrl: '/src/assets/images/dish_ghanaian_jollof_platter_1795999082709.jpg',
      featured: true,
    },
    {
      id: 'menu-2',
      name: 'Herb-Crusted Red Snapper & Jumbo Prawns',
      description:
        'Pan-seared Atlantic red snapper topped with fresh herb gremolata alongside grilled jumbo prawns, saffron citrus butter sauce, and charred asparagus.',
      priceGhs: 295,
      isSamplePrice: true,
      category: 'Continental Dishes',
      availability: 'Available',
      imageUrl: '/src/assets/images/dish_continental_grill_1795999083255.jpg',
      featured: true,
    },
    {
      id: 'menu-3',
      name: 'Charcoal-Grilled Tilapia & Hand-Turned Banku',
      description:
        'Whole fresh tilapia marinated in aromatic garlic, ginger, and green herbs, served with smooth banku, slow-cooked okro stew, and triple-pepper relish.',
      priceGhs: 210,
      isSamplePrice: true,
      category: 'Ghanaian Dishes',
      availability: 'Available',
      imageUrl: '/src/assets/images/hero_luxury_feast_1795999080193.jpg',
      featured: true,
    },
    {
      id: 'menu-4',
      name: 'Roasted Herb Chicken Supreme & Root Medallions',
      description:
        'Free-range chicken breast roasted with rosemary jus, glazed heirloom carrots, buttered baby potatoes, and sautéed French green beans.',
      priceGhs: 240,
      isSamplePrice: true,
      category: 'Continental Dishes',
      availability: 'Available',
      imageUrl: '/src/assets/images/service_home_cooking_1795999082669.jpg',
      featured: true,
    },
    {
      id: 'menu-5',
      name: 'Royal Waakye Heritage Platter',
      description:
        'Fragrant rice and black-eyed peas cooked in sorghum leaves, accompanied by braised beef, gari foto, talia, boiled egg, ripe plantain, and avocado.',
      priceGhs: 175,
      isSamplePrice: true,
      category: 'Ghanaian Dishes',
      availability: 'Available',
    },
    {
      id: 'menu-6',
      name: 'Coconut Saffron Basmati Pilaf',
      description:
        'Fluffy basmati rice infused with toasted coconut milk, saffron threads, caramelized shallots, and roasted cashews.',
      priceGhs: 145,
      isSamplePrice: true,
      category: 'Rice Dishes',
      availability: 'Available',
    },
    {
      id: 'menu-7',
      name: 'Ghanaian Special Fried Rice & Crispy Wings',
      description:
        'Wok-tossed jasmine rice with crisp seasonal vegetables, sesame oil, and honey-soy glazed chicken wings.',
      priceGhs: 165,
      isSamplePrice: true,
      category: 'Rice Dishes',
      availability: 'Available',
    },
    {
      id: 'menu-8',
      name: 'Slow-Simmered Goat Light Soup',
      description:
        'Traditional clear aromatic broth steeped with fresh garden eggs, akokobesa, ginger, and tender slow-braised goat cuts, paired with fufu or omo tuo.',
      priceGhs: 195,
      isSamplePrice: true,
      category: 'Soups and Stews',
      availability: 'Available',
    },
    {
      id: 'menu-9',
      name: 'Velvety Groundnut Soup & Smoked Guinea Fowl',
      description:
        'Rich roasted peanut soup simmered until silky, served with smoked guinea fowl and steamed rice balls.',
      priceGhs: 220,
      isSamplePrice: true,
      category: 'Soups and Stews',
      availability: 'Seasonal',
    },
    {
      id: 'menu-10',
      name: 'Palava Sauce (Kontomire) with Boiled Yam',
      description:
        'Fresh cocoyam leaves braised with toasted melon seeds, smoked mackerel, and palm-infused tomato base alongside fluffy Pona yam.',
      priceGhs: 160,
      isSamplePrice: true,
      category: 'Soups and Stews',
      availability: 'Available',
    },
    {
      id: 'menu-11',
      name: 'Spiced Kelewele & Peppered Beef Skewers',
      description:
        'Ginger-clove spiced sweet plantain cubes paired with smoky suya-crusted beef skewers and roasted peanuts.',
      priceGhs: 130,
      isSamplePrice: true,
      category: 'Grilled and Fried Foods',
      availability: 'Available',
    },
    {
      id: 'menu-12',
      name: 'Crispy Calamari & Lemon Garlic Prawns',
      description:
        'Lightly dusted calamari rings and seared tiger prawns served with spiced citrus aioli and micro-herbs.',
      priceGhs: 215,
      isSamplePrice: true,
      category: 'Grilled and Fried Foods',
      availability: 'Available',
    },
    {
      id: 'menu-13',
      name: 'Crab & Sweet Plantain Canapé Tartlets',
      description:
        'Crisp pastry shells filled with hand-picked Atlantic crab, ginger mayo, and caramelized plantain confetti—crafted for cocktail receptions.',
      priceGhs: 140,
      isSamplePrice: true,
      category: 'Appetizers',
      availability: 'Available',
    },
    {
      id: 'menu-14',
      name: 'Spiced Suya Crostini & Whipped Ricotta',
      description:
        'Toasted sourdough medallions topped with whipped herb ricotta, charred beef tenderloin strips, and pomegranate glaze.',
      priceGhs: 150,
      isSamplePrice: true,
      category: 'Appetizers',
      availability: 'Available',
    },
    {
      id: 'menu-15',
      name: 'Warm Spiced Mango & Vanilla Bean Tart',
      description:
        'Buttery shortcrust tart layered with Madagascar vanilla pastry cream and caramelized Ghanaian mango.',
      priceGhs: 115,
      isSamplePrice: true,
      category: 'Desserts',
      availability: 'Available',
    },
    {
      id: 'menu-16',
      name: 'Single-Origin Ghana Dark Chocolate Ganache',
      description:
        'Silky 70% dark chocolate torte finished with flaky sea salt, toasted hazelnuts, and espresso cream.',
      priceGhs: 125,
      isSamplePrice: true,
      category: 'Desserts',
      availability: 'Available',
    },
    {
      id: 'menu-17',
      name: 'Spiced Hibiscus Sobolo Reserve',
      description:
        'Cold-brewed hibiscus petals steeped with fresh pineapple peel, cloves, grains of paradise, and crushed ginger.',
      priceGhs: 45,
      isSamplePrice: true,
      category: 'Drinks',
      availability: 'Available',
    },
    {
      id: 'menu-18',
      name: 'Fresh Pineapple, Mint & Ginger Cooler',
      description:
        'Cold-pressed Sugarloaf pineapple balanced with fiery fresh ginger root and garden mint over crushed ice.',
      priceGhs: 50,
      isSamplePrice: true,
      category: 'Drinks',
      availability: 'Available',
    },
  ],
  gallery: [
    {
      id: 'gal-1',
      title: 'Candlelit Harvest Banquet',
      category: 'Food Presentation',
      caption: 'Layered stoneware service featuring smoky jollof, grilled tilapia, and burgundy floral styling.',
      imageUrl: '/src/assets/images/hero_luxury_feast_1795999080193.jpg',
      aspect: 'wide',
    },
    {
      id: 'gal-2',
      title: 'Grand Reception Buffet & Table Styling',
      category: 'Wedding Catering',
      caption: 'Full-service wedding banquet hall dressed in crisp linen, champagne gold cutlery, and abundant buffet platters.',
      imageUrl: '/src/assets/images/service_event_catering_1795999082988.jpg',
      aspect: 'wide',
    },
    {
      id: 'gal-3',
      title: 'Intimate Private Home Dining',
      category: 'Home Cooking',
      caption: 'Four-course plated dinner prepared and served tableside inside a private residence.',
      imageUrl: '/src/assets/images/service_home_cooking_1795999082669.jpg',
      aspect: 'square',
    },
    {
      id: 'gal-4',
      title: 'Signature Jollof & Kelewele Bowl',
      category: 'Finished Dishes',
      caption: 'Handcrafted ceramic plating showcasing smoky Ghanaian party jollof with chargrilled chicken.',
      imageUrl: '/src/assets/images/dish_ghanaian_jollof_platter_1795999082709.jpg',
      aspect: 'square',
    },
    {
      id: 'gal-5',
      title: 'Herb-Crusted Snapper & Prawns',
      category: 'Finished Dishes',
      caption: 'Fine dining continental seafood plating with saffron citrus reduction and charred asparagus.',
      imageUrl: '/src/assets/images/dish_continental_grill_1795999083255.jpg',
      aspect: 'square',
    },
    {
      id: 'gal-6',
      title: 'Chef Miss Ona in the Residence Kitchen',
      category: 'Kitchen Preparation',
      caption: 'Careful mise-en-place and fresh herb preparation ahead of an evening private dinner service.',
      imageUrl: '/src/assets/images/chef_miss_ona_portrait_1795999081866.jpg',
      aspect: 'tall',
    },
    {
      id: 'gal-7',
      title: 'Milestone Birthday Dinner Table',
      category: 'Birthday Catering',
      caption: 'Custom printed menus, gold taper candles, and curated multi-course hospitality for intimate celebrations.',
      imageUrl: '/src/assets/images/service_home_cooking_1795999082669.jpg',
      aspect: 'square',
    },
    {
      id: 'gal-8',
      title: 'Tiered Buffet & Reception Layout',
      category: 'Buffet Arrangements',
      caption: 'Structured hot and cold service stations designed for smooth guest flow at large celebrations.',
      imageUrl: '/src/assets/images/service_event_catering_1795999082988.jpg',
      aspect: 'wide',
    },
    {
      id: 'gal-9',
      title: 'Bespoke Table Architecture',
      category: 'Event Setups',
      caption: 'Coordinated floral accents, linen folds, and serviceware curated prior to guest arrival.',
      imageUrl: '/src/assets/images/hero_luxury_feast_1795999080193.jpg',
      aspect: 'square',
    },
  ],
  testimonials: [
    {
      id: 'test-1',
      clientName: 'Akosua Mensah-Bonsu',
      eventRole: 'Bride · Traditional & White Wedding Reception, East Legon',
      quote:
        'Miss Ona and her culinary brigade handled 220 guests with remarkable grace. Every tray of jollof arrived piping hot, and our continental course felt like a five-star dining room.',
      outcome: '220 guests served across a dual Ghanaian & Continental reception with zero service delays.',
    },
    {
      id: 'test-2',
      clientName: 'Dr. Kwame Boateng',
      eventRole: 'Private Residence Client · Cantonments',
      quote:
        'Having Miss Ona prepare our family’s weekly meals and host our anniversary dinner transformed our home routine. Thoughtful nutrition, spotless kitchen cleanup, and unforgettable flavor.',
      outcome: 'Ongoing weekly family meal preparation plus quarterly private dinner hosting.',
    },
    {
      id: 'test-3',
      clientName: 'Efua Osei-Tutu',
      eventRole: 'Executive Operations Lead · Corporate Board Summit, Airport Residential',
      quote:
        'Our visiting directors could not stop praising the herb-crusted snapper and spiced sobolo welcome service. Professional from menu tasting to final clearing.',
      outcome: 'Three-day executive board hospitality for 45 senior delegates.',
    },
  ],
  bookings: [],
  customers: [],
  sessions: [],
};

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(keyHex, 'hex');
  if (derivedBuffer.length !== keyBuffer.length) return false;
  return crypto.timingSafeEqual(derivedBuffer, keyBuffer);
}

function toPublicCustomer(customer: CustomerRecord) {
  return {
    id: customer.id,
    fullName: customer.fullName,
    email: customer.email,
    phone: customer.phone,
    defaultLocation: customer.defaultLocation,
    createdAt: customer.createdAt,
  };
}

function getAuthenticatedCustomer(req: express.Request, store: StoreShape): CustomerRecord | null {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return null;
  const session = (store.sessions || []).find((s) => s.token === token);
  if (!session) return null;
  return (store.customers || []).find((c) => c.id === session.customerId) || null;
}

function readStore(): StoreShape {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(INITIAL_STORE, null, 2), 'utf-8');
    return structuredClone(INITIAL_STORE);
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as StoreShape;
    return {
      ...parsed,
      customers: Array.isArray(parsed.customers) ? parsed.customers : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    };
  } catch {
    return structuredClone(INITIAL_STORE);
  }
}

function writeStore(data: StoreShape): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/data', (_req, res) => {
    const store = readStore();
    res.json({
      about: store.about,
      menu: store.menu,
      gallery: store.gallery,
      testimonials: store.testimonials,
      bookings: store.bookings,
    });
  });

  // Customer Authentication & Profile Endpoints
  app.post('/api/auth/register', (req, res) => {
    const store = readStore();
    const { fullName, email, phone, password, defaultLocation } = req.body ?? {};
    const cleanEmail = String(email ?? '').trim().toLowerCase();
    if (!fullName || !cleanEmail || !password || String(password).length < 6) {
      res.status(400).json({
        error: 'Full name, valid email, and a password of at least 6 characters are required.',
      });
      return;
    }
    const existing = (store.customers || []).find((c) => c.email.toLowerCase() === cleanEmail);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const newCustomer: CustomerRecord = {
      id: `cust-${Date.now()}`,
      fullName: String(fullName).trim(),
      email: cleanEmail,
      phone: String(phone ?? '').trim(),
      defaultLocation: String(defaultLocation ?? '').trim(),
      passwordHash: hashPassword(String(password)),
      createdAt: new Date().toISOString(),
    };
    const token = crypto.randomBytes(24).toString('hex');
    store.customers = [...(store.customers || []), newCustomer];
    store.sessions = [...(store.sessions || []), { token, customerId: newCustomer.id, createdAt: new Date().toISOString() }];
    writeStore(store);

    res.status(201).json({
      token,
      user: toPublicCustomer(newCustomer),
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const store = readStore();
    const { email, password } = req.body ?? {};
    const cleanEmail = String(email ?? '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const customer = (store.customers || []).find((c) => c.email.toLowerCase() === cleanEmail);
    if (!customer || !verifyPassword(String(password), customer.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = crypto.randomBytes(24).toString('hex');
    store.sessions = [...(store.sessions || []), { token, customerId: customer.id, createdAt: new Date().toISOString() }];
    writeStore(store);

    res.json({
      token,
      user: toPublicCustomer(customer),
    });
  });

  app.get('/api/auth/me', (req, res) => {
    const store = readStore();
    const customer = getAuthenticatedCustomer(req, store);
    if (!customer) {
      res.status(401).json({ error: 'Not authenticated.' });
      return;
    }
    res.json({ user: toPublicCustomer(customer) });
  });

  app.put('/api/auth/profile', (req, res) => {
    const store = readStore();
    const customer = getAuthenticatedCustomer(req, store);
    if (!customer) {
      res.status(401).json({ error: 'Not authenticated.' });
      return;
    }
    const { fullName, phone, defaultLocation } = req.body ?? {};
    store.customers = (store.customers || []).map((c) =>
      c.id === customer.id
        ? {
            ...c,
            fullName: fullName ? String(fullName).trim() : c.fullName,
            phone: phone !== undefined ? String(phone).trim() : c.phone,
            defaultLocation:
              defaultLocation !== undefined ? String(defaultLocation).trim() : c.defaultLocation,
          }
        : c
    );
    writeStore(store);
    const updated = store.customers.find((c) => c.id === customer.id)!;
    res.json({ user: toPublicCustomer(updated) });
  });

  app.post('/api/auth/logout', (req, res) => {
    const store = readStore();
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (token) {
      store.sessions = (store.sessions || []).filter((s) => s.token !== token);
      writeStore(store);
    }
    res.json({ ok: true });
  });

  app.get('/api/my-bookings', (req, res) => {
    const store = readStore();
    const customer = getAuthenticatedCustomer(req, store);
    if (!customer) {
      res.status(401).json({ error: 'Not authenticated.' });
      return;
    }
    const myBookings = store.bookings.filter(
      (b) => String(b.email ?? '').trim().toLowerCase() === customer.email.toLowerCase()
    );
    res.json({ bookings: myBookings });
  });

  app.put('/api/about', (req, res) => {
    const store = readStore();
    if (!req.body || typeof req.body !== 'object') {
      res.status(400).json({ error: 'Invalid profile payload.' });
      return;
    }
    store.about = { ...store.about, ...req.body };
    writeStore(store);
    res.json(store.about);
  });

  app.post('/api/menu', (req, res) => {
    const store = readStore();
    const { name, description, priceGhs, category, availability, imageUrl, featured, isSamplePrice } = req.body ?? {};
    if (!name || !category || typeof priceGhs !== 'number') {
      res.status(400).json({ error: 'Menu item name, category, and numeric price are required.' });
      return;
    }
    const newItem = {
      id: `menu-${Date.now()}`,
      name: String(name).trim(),
      description: String(description ?? '').trim(),
      priceGhs: Math.max(0, Number(priceGhs)),
      isSamplePrice: isSamplePrice !== false,
      category: String(category),
      availability: String(availability || 'Available'),
      imageUrl: imageUrl ? String(imageUrl) : undefined,
      featured: Boolean(featured),
    };
    store.menu.unshift(newItem);
    writeStore(store);
    res.status(201).json(newItem);
  });

  app.put('/api/menu/:id', (req, res) => {
    const store = readStore();
    const index = store.menu.findIndex((item) => item.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: 'Menu item not found.' });
      return;
    }
    store.menu[index] = {
      ...store.menu[index],
      ...req.body,
      id: req.params.id,
    };
    writeStore(store);
    res.json(store.menu[index]);
  });

  app.delete('/api/menu/:id', (req, res) => {
    const store = readStore();
    const nextMenu = store.menu.filter((item) => item.id !== req.params.id);
    if (nextMenu.length === store.menu.length) {
      res.status(404).json({ error: 'Menu item not found.' });
      return;
    }
    store.menu = nextMenu;
    writeStore(store);
    res.json({ deletedId: req.params.id });
  });

  app.post('/api/gallery', (req, res) => {
    const store = readStore();
    const { title, category, caption, imageUrl, aspect } = req.body ?? {};
    if (!title || !category || !imageUrl) {
      res.status(400).json({ error: 'Title, category, and image selection are required.' });
      return;
    }
    const newEntry = {
      id: `gal-${Date.now()}`,
      title: String(title).trim(),
      category: String(category),
      caption: String(caption ?? '').trim(),
      imageUrl: String(imageUrl),
      aspect: aspect || 'square',
    };
    store.gallery.unshift(newEntry);
    writeStore(store);
    res.status(201).json(newEntry);
  });

  app.delete('/api/gallery/:id', (req, res) => {
    const store = readStore();
    const nextGallery = store.gallery.filter((item) => item.id !== req.params.id);
    if (nextGallery.length === store.gallery.length) {
      res.status(404).json({ error: 'Gallery item not found.' });
      return;
    }
    store.gallery = nextGallery;
    writeStore(store);
    res.json({ deletedId: req.params.id });
  });

  app.post('/api/bookings', (req, res) => {
    const store = readStore();
    const {
      clientName,
      email,
      phone,
      serviceType,
      eventType,
      preferredDate,
      guestCount,
      location,
      shortlistedDishes,
      notes,
    } = req.body ?? {};

    if (!clientName || !email || !phone || !serviceType || !preferredDate) {
      res.status(400).json({ error: 'Name, email, phone, service type, and preferred date are required.' });
      return;
    }

    const referenceCode = `ONA-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const booking = {
      id: `book-${Date.now()}`,
      referenceCode,
      clientName: String(clientName).trim(),
      email: String(email).trim(),
      phone: String(phone).trim(),
      serviceType: String(serviceType),
      eventType: String(eventType || serviceType).trim(),
      preferredDate: String(preferredDate),
      guestCount: Math.max(1, Number(guestCount) || 1),
      location: String(location ?? '').trim(),
      shortlistedDishes: Array.isArray(shortlistedDishes) ? shortlistedDishes.map(String) : [],
      notes: String(notes ?? '').trim(),
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    store.bookings.unshift(booking);
    writeStore(store);
    res.status(201).json(booking);
  });

  app.patch('/api/bookings/:id', (req, res) => {
    const store = readStore();
    const index = store.bookings.findIndex((b) => b.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    const { status } = req.body ?? {};
    if (!['Pending', 'Confirmed', 'Completed'].includes(status)) {
      res.status(400).json({ error: 'Invalid booking status.' });
      return;
    }
    store.bookings[index] = { ...store.bookings[index], status };
    writeStore(store);
    res.json(store.bookings[index]);
  });

  const httpServer = http.createServer(app);
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const enableHmr =
      process.env.ENABLE_HMR === 'true' && process.env.DISABLE_HMR !== 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: enableHmr ? { server: httpServer } : false,
        ws: enableHmr ? undefined : false,
      },
      appType: 'spa',
    });
    if (!enableHmr) {
      app.get('/@vite/client', (_req, res) => {
        res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(id) {
  return id;
}
export class ErrorOverlay {}
`);
      });
    }
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '0.0.0.0';
  httpServer.listen(port, host, () => {
    console.log(`Miss Ona Cooking Services server running on http://${host}:${port}`);
  });
}

startServer();
