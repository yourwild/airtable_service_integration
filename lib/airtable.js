import Airtable from 'airtable';
import fs from 'fs';
import path from 'path';

// Load environment variables
const pat = process.env.AIRTABLE_PAT;
const baseId = process.env.AIRTABLE_BASE_ID;

// Check if credentials are present, otherwise run in Mock Mode
const isMockMode = !pat || pat === 'pat_your_personal_access_token_here' || !baseId || baseId === 'app_your_base_id_here';

if (isMockMode) {
  console.log('⚠️  Airtable API credentials not set. Running in MOCK MODE.');
} else {
  console.log('🔌 Airtable API initialized with PAT and Base ID:', baseId);
}

// Mock Data for Products
const MOCK_PRODUCTS = [
  {
    id: 'prod_1',
    Name: 'AeroGlide Mechanical Keyboard',
    Description: 'Custom 75% mechanical keyboard with hot-swappable tactile switches, double-shot PBT keycaps, and custom aircraft-grade aluminum chassis. Includes fully customizable RGB backlighting.',
    Price: 189.99,
    Category: 'Electronics',
    Status: 'In Stock',
    ImageUrl: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 'prod_2',
    Name: 'Minimalist Walnut Standing Desk',
    Description: 'Solid American Walnut tabletop paired with a dual-motor electric standing desk frame. Programmable height presets, anti-collision technology, and integrated cable management tray.',
    Price: 749.99,
    Category: 'Office',
    Status: 'In Stock',
    ImageUrl: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 'prod_3',
    Name: 'Zenith Active Noise-Canceling Headphones',
    Description: 'Premium wireless over-ear headphones with custom 40mm dynamic drivers, hybrid active noise cancellation, transparency mode, and up to 45 hours of battery life with ultra-fast charging.',
    Price: 299.99,
    Category: 'Electronics',
    Status: 'Low Stock',
    ImageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 'prod_4',
    Name: 'ErgoAlign Task Chair',
    Description: 'Ergonomic office task chair featuring self-adjusting lumbar support, 4D adjustable armrests, weight-activated tension control, and breathable high-density mesh back.',
    Price: 420.00,
    Category: 'Office',
    Status: 'In Stock',
    ImageUrl: 'https://images.unsplash.com/photo-1580481072645-022f9a6dbf27?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 'prod_5',
    Name: 'Merino Wool Desk Mat (XL)',
    Description: 'Desk pad crafted from premium 100% natural merino wool felt. Provides a soft, warm surface for hands and protection for the desk. Non-slip natural rubber backing.',
    Price: 65.00,
    Category: 'Office',
    Status: 'In Stock',
    ImageUrl: 'https://images.unsplash.com/photo-1632292224971-0d45778b3002?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 'prod_6',
    Name: 'Ultra-Compact GaN Charger 100W',
    Description: 'Next-generation Gallium Nitride wall charger with 3 USB-C and 1 USB-A ports. Intelligently distributes power to charge your laptop, tablet, and phone simultaneously.',
    Price: 59.99,
    Category: 'Electronics',
    Status: 'Out of Stock',
    ImageUrl: 'https://images.unsplash.com/photo-1622445262465-2481c8573da9?q=80&w=600&auto=format&fit=crop'
  }
];

// File-based Mock Database for Inquiries
const MOCK_DB_PATH = path.join(process.cwd(), '.inquiries_db.json');

function readMockInquiries() {
  try {
    if (!fs.existsSync(MOCK_DB_PATH)) {
      // Create with initial inquiries
      const initialInquiries = [
        {
          id: 'inq_1',
          ClientName: 'Sarah Jenkins',
          ClientEmail: 'sarah.j@example.com',
          Message: 'Hello! I am planning a home office setup and would love to know if the Walnut Standing Desk tabletop has pre-drilled holes for the assembly instructions.',
          ProductId: 'prod_2',
          ProductName: 'Minimalist Walnut Standing Desk',
          Status: 'New',
          CreatedAt: new Date(Date.now() - 3600000 * 24).toISOString() // 1 day ago
        },
        {
          id: 'inq_2',
          ClientName: 'David Chen',
          ClientEmail: 'dchen@example.com',
          Message: 'Does the GaN charger support charging both a MacBook Pro 16" and an iPad Pro at maximum speeds at the same time?',
          ProductId: 'prod_6',
          ProductName: 'Ultra-Compact GaN Charger 100W',
          Status: 'In Progress',
          CreatedAt: new Date(Date.now() - 3600000 * 6).toISOString() // 6 hours ago
        }
      ];
      fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(initialInquiries, null, 2), 'utf-8');
      return initialInquiries;
    }
    const data = fs.readFileSync(MOCK_DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading mock inquiries database:', err);
    return [];
  }
}

function writeMockInquiries(inquiries) {
  try {
    fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(inquiries, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing mock inquiries database:', err);
  }
}

// Initialize Airtable base client if not in mock mode
let base;
if (!isMockMode) {
  base = new Airtable({ apiKey: pat }).base(baseId);
}

/**
 * Fetch all products from Airtable (or fallback to Mock Products)
 */
export async function getProducts() {
  if (isMockMode) {
    return MOCK_PRODUCTS;
  }

  try {
    const records = await base('Products').select({
      view: 'Grid view' // Default view name in Airtable
    }).all();

    return records.map(record => ({
      id: record.id,
      Name: record.get('Name') || '',
      Description: record.get('Description') || '',
      Price: record.get('Price') || 0,
      Category: record.get('Category') || 'Other',
      Status: record.get('Status') || 'In Stock',
      ImageUrl: record.get('ImageUrl') || ''
    }));
  } catch (error) {
    console.error('Airtable getProducts error, falling back to mock data:', error);
    return MOCK_PRODUCTS;
  }
}

/**
 * Fetch a single product by ID
 */
export async function getProductById(productId) {
  if (isMockMode) {
    return MOCK_PRODUCTS.find(p => p.id === productId) || null;
  }

  try {
    const record = await base('Products').find(productId);
    return {
      id: record.id,
      Name: record.get('Name') || '',
      Description: record.get('Description') || '',
      Price: record.get('Price') || 0,
      Category: record.get('Category') || 'Other',
      Status: record.get('Status') || 'In Stock',
      ImageUrl: record.get('ImageUrl') || ''
    };
  } catch (error) {
    console.error(`Airtable getProductById error for ${productId}, falling back to mock data:`, error);
    return MOCK_PRODUCTS.find(p => p.id === productId) || null;
  }
}

/**
 * Get all inquiries, joined with product info
 */
export async function getInquiries() {
  if (isMockMode) {
    const inquiries = readMockInquiries();
    // Resolve product names
    return inquiries.map(inq => {
      const prod = MOCK_PRODUCTS.find(p => p.id === inq.ProductId);
      return {
        ...inq,
        ProductName: prod ? prod.Name : 'Unknown Product'
      };
    });
  }

  try {
    const records = await base('Inquiries').select({
      sort: [{ field: 'CreatedAt', direction: 'desc' }]
    }).all();

    // Map records to clean objects
    const inquiries = records.map(record => ({
      id: record.id,
      ClientName: record.get('ClientName') || '',
      ClientEmail: record.get('ClientEmail') || '',
      Message: record.get('Message') || '',
      ProductId: record.get('ProductId') || '',
      Status: record.get('Status') || 'New',
      CreatedAt: record.get('CreatedAt') || record.get('CreatedTime') || ''
    }));

    // Fetch product details for names
    const products = await getProducts();
    const productMap = products.reduce((acc, p) => {
      acc[p.id] = p.Name;
      return acc;
    }, {});

    return inquiries.map(inq => ({
      ...inq,
      ProductName: productMap[inq.ProductId] || 'Unknown Product'
    }));
  } catch (error) {
    console.error('Airtable getInquiries error, falling back to mock data:', error);
    // Fallback to mock data
    const inquiries = readMockInquiries();
    return inquiries.map(inq => {
      const prod = MOCK_PRODUCTS.find(p => p.id === inq.ProductId);
      return {
        ...inq,
        ProductName: prod ? prod.Name : 'Unknown Product'
      };
    });
  }
}

/**
 * Submit a new customer inquiry
 */
export async function createInquiry({ ClientName, ClientEmail, Message, ProductId }) {
  const createdAt = new Date().toISOString();

  if (isMockMode) {
    const inquiries = readMockInquiries();
    const newInquiry = {
      id: `inq_${Date.now()}`,
      ClientName,
      ClientEmail,
      Message,
      ProductId,
      Status: 'New',
      CreatedAt: createdAt
    };
    inquiries.unshift(newInquiry); // Add to beginning
    writeMockInquiries(inquiries);

    const prod = MOCK_PRODUCTS.find(p => p.id === ProductId);
    return {
      ...newInquiry,
      ProductName: prod ? prod.Name : 'Unknown Product'
    };
  }

  try {
    const record = await base('Inquiries').create({
      ClientName,
      ClientEmail,
      Message,
      ProductId,
      Status: 'New',
      CreatedAt: createdAt
    });

    const prod = await getProductById(ProductId);

    return {
      id: record.id,
      ClientName: record.get('ClientName'),
      ClientEmail: record.get('ClientEmail'),
      Message: record.get('Message'),
      ProductId: record.get('ProductId'),
      Status: record.get('Status'),
      CreatedAt: record.get('CreatedAt') || createdAt,
      ProductName: prod ? prod.Name : 'Unknown Product'
    };
  } catch (error) {
    console.error('Airtable createInquiry error:', error);
    throw error;
  }
}

/**
 * Update the status of an inquiry (Dynamic Data Action)
 */
export async function updateInquiryStatus(inquiryId, newStatus) {
  if (isMockMode) {
    const inquiries = readMockInquiries();
    const index = inquiries.findIndex(inq => inq.id === inquiryId);
    if (index !== -1) {
      inquiries[index].Status = newStatus;
      writeMockInquiries(inquiries);
      const prod = MOCK_PRODUCTS.find(p => p.id === inquiries[index].ProductId);
      return {
        ...inquiries[index],
        ProductName: prod ? prod.Name : 'Unknown Product'
      };
    }
    throw new Error(`Inquiry with ID ${inquiryId} not found in mock database`);
  }

  try {
    const record = await base('Inquiries').update(inquiryId, {
      Status: newStatus
    });

    const productId = record.get('ProductId');
    const prod = productId ? await getProductById(productId) : null;

    return {
      id: record.id,
      ClientName: record.get('ClientName'),
      ClientEmail: record.get('ClientEmail'),
      Message: record.get('Message'),
      ProductId: productId,
      Status: record.get('Status'),
      CreatedAt: record.get('CreatedAt'),
      ProductName: prod ? prod.Name : 'Unknown Product'
    };
  } catch (error) {
    console.error(`Airtable updateInquiryStatus error for ID ${inquiryId}:`, error);
    throw error;
  }
}
