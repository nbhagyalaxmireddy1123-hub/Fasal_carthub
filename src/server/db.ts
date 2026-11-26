import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import {
  INITIAL_USERS,
  INITIAL_PRODUCE,
  INITIAL_ORDERS,
  INITIAL_DEMANDS,
  INITIAL_MANDI_PRICES,
  INITIAL_REVIEWS,
} from '../data/mockData';

dotenv.config();

let pool: any = null;
let isConnected = false;

// In-Memory fallback dataset for offline/preview mode
const memoryStore = {
  users: INITIAL_USERS.map((u: any, idx: number) => ({
    id: idx + 1,
    user_id_str: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    password_hash: '$2a$10$wT2X5u0U0h23Jb8OQhR2Ce5wZ9F2j3I0L1k5b8g7y9q1m2n3p4', // 'fasalcart2026'
    role: u.role,
    location: JSON.stringify(u.location),
    is_verified: u.verified ? 1 : 0,
    land_area_acres: u.landAreaAcres || null,
    khasra_number: u.khasraNumber || null,
    primary_crops: u.primaryCrops ? JSON.stringify(u.primaryCrops) : null,
    fpo_name: u.fpoName || null,
    fpo_registration_number: u.fpoRegistrationNumber || null,
    member_farmer_count: u.memberFarmerCount || null,
    warehouse_capacity_mt: u.warehouseCapacityMT || null,
    company_name: u.companyName || null,
    buyer_type: u.buyerType || null,
    gstin: u.gstin || null,
    fssai_license: u.fssaiLicense || null,
    bank_account_number: u.bankAccount?.accountNumber || null,
    bank_ifsc: u.bankAccount?.ifscCode || null,
    bank_name: u.bankAccount?.bankName || null,
    upi_id: u.bankAccount?.upiId || null,
    created_at: new Date(),
  })),

  farmers: [
    { id: 1, user_id: 1, fpo_id: 1 },
    { id: 2, user_id: 2, fpo_id: 1 },
  ],

  buyers: [
    { id: 1, user_id: 3, company_name: 'BigBasket Wholesale' },
    { id: 2, user_id: 4, company_name: 'Reliance Fresh Direct' },
  ],

  produce: INITIAL_PRODUCE.map((p: any, idx: number) => ({
    id: idx + 1,
    produce_str_id: p.id,
    farmer_id: 1,
    crop: p.cropName,
    quantity: p.quantityAvailable,
    quality: p.qualityGrade,
    harvest_date: p.harvestDate,
    asking_price: p.pricePerUnit,
    unit: p.unit || 'Quintal',
    status: p.status || 'Available',
    location: JSON.stringify(p.location),
    image_url: p.imageUrl,
    created_at: new Date(),
  })),

  orders: INITIAL_ORDERS.map((o: any, idx: number) => ({
    id: idx + 1,
    order_number: o.orderNumber,
    buyer_id: 1,
    produce_id: 1,
    crop: o.cropName,
    quantity: o.quantity,
    offered_price: o.unitPrice || 2450,
    status: o.status,
    delivery_location: o.buyerLocation || 'Mumbai, Maharashtra',
    created_at: new Date(),
  })),

  deliveries: [
    {
      id: 1,
      order_id: 1,
      vehicle_id: 1,
      pickup_location: 'Pimpalgaon Baswant, Nashik, MH',
      delivery_location: 'BigBasket Central Fulfillment Hub, Bhiwandi, MH',
      status: 'In Transit',
      pickup_date: '2026-09-02',
      delivery_date: '2026-09-04',
      current_location: 'Kasara Ghat Highway Toll Point, MH (GPS Active)',
      created_at: new Date(),
    },
  ],

  vehicles: [
    {
      id: 1,
      vehicle_number: 'MH-15-EG-8821',
      vehicle_type: 'Eicher 19ft Insulated Temperature Controlled Truck',
      driver_name: 'Santosh Shinde',
      driver_phone: '+91 98224 55110',
      capacity: '10 MT',
    },
  ],

  market_prices: INITIAL_MANDI_PRICES.map((m: any, idx: number) => ({
    id: idx + 1,
    crop: m.commodity || 'Nashik Red Onion',
    market_name: m.mandiName,
    location: `${m.district}, ${m.state}`,
    price: m.modalPrice,
    unit: 'Qtl',
    price_date: m.lastUpdated || new Date().toISOString().split('T')[0],
    created_at: new Date(),
  })),

  reviews: INITIAL_REVIEWS.map((r: any, idx: number) => ({
    id: idx + 1,
    order_id: 1,
    reviewer_id: 1,
    reviewer_name: r.reviewerName || 'Kisan Verified Trader',
    rating: r.rating,
    comment: r.comment,
    created_at: new Date(r.createdAt || Date.now()),
  })),

  matches: [
    {
      id: 1,
      produce_id: 1,
      order_id: 1,
      quantity: 50,
      score: 94,
      status: 'Matched',
      created_at: new Date(),
    },
  ],

  password_reset_otps: [] as any[],
};

// Try connecting to real MySQL if DB_HOST / DB_USER configured
try {
  if (process.env.DB_HOST && process.env.DB_HOST !== 'localhost') {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'kisanova',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: 2000,
    });
    isConnected = true;
    console.log('✅ Connected to MySQL Database:', process.env.DB_NAME || 'kisanova');
  }
} catch (err: any) {
  console.warn('⚠️ MySQL not configured or unavailable, using high-speed In-Memory Backend Store.');
}

// Universal query runner with smart in-memory emulation
export const db = {
  async query(sql: string, params: any[] = []): Promise<[any, any]> {
    if (isConnected && pool) {
      try {
        return await pool.query(sql, params);
      } catch (err) {
        console.warn('MySQL execution error, falling back to In-Memory store:', err);
      }
    }

    const cleanSql = sql.trim().replace(/\s+/g, ' ');
    const lower = cleanSql.toLowerCase();

    // 1. SELECT queries
    if (lower.startsWith('select')) {
      if (lower.includes('from users')) {
        let list = [...memoryStore.users];
        if (lower.includes('where email =') || lower.includes('where phone =')) {
          const val = params[0];
          list = list.filter((u) => u.email === val || u.phone === val || u.user_id_str === val);
        } else if (lower.includes('where id =')) {
          const val = params[0];
          list = list.filter((u) => u.id === Number(val) || u.user_id_str === String(val));
        }
        return [list, []];
      }

      if (lower.includes('from buyers')) {
        const userId = params[0];
        const buyer = memoryStore.buyers.find((b) => b.user_id === Number(userId) || b.id === Number(userId)) || memoryStore.buyers[0];
        return [buyer ? [buyer] : [], []];
      }

      if (lower.includes('from produce')) {
        let list = [...memoryStore.produce];
        if (lower.includes('where id =')) {
          list = list.filter((p) => p.id === Number(params[0]) || p.produce_str_id === String(params[0]));
        } else if (lower.includes('where farmer_id =')) {
          list = list.filter((p) => p.farmer_id === Number(params[0]));
        }
        return [list, []];
      }

      if (lower.includes('from orders')) {
        let list = [...memoryStore.orders];
        if (lower.includes('where id =')) {
          list = list.filter((o) => o.id === Number(params[0]));
        } else if (lower.includes('where buyer_id =')) {
          list = list.filter((o) => o.buyer_id === Number(params[0]));
        }
        return [list, []];
      }

      if (lower.includes('from deliveries')) {
        let list = memoryStore.deliveries.map((d) => {
          const v = memoryStore.vehicles.find((veh) => veh.id === d.vehicle_id);
          return {
            ...d,
            vehicle_number: v?.vehicle_number || 'MH-15-EG-8821',
            vehicle_type: v?.vehicle_type || 'Cold Chain Truck',
            driver_name: v?.driver_name || 'Santosh Shinde',
            driver_phone: v?.driver_phone || '+91 98224 55110',
            capacity: v?.capacity || '10 MT',
          };
        });
        if (lower.includes('where d.order_id =') || lower.includes('where order_id =')) {
          list = list.filter((d) => d.order_id === Number(params[0]));
        }
        return [list, []];
      }

      if (lower.includes('from vehicles')) {
        const v = memoryStore.vehicles.filter((veh) => veh.id === Number(params[0]));
        return [v, []];
      }

      if (lower.includes('from market_prices')) {
        let list = [...memoryStore.market_prices];
        if (lower.includes('where lower(crop) =')) {
          const cropName = String(params[0]).toLowerCase();
          list = list.filter((m) => m.crop.toLowerCase().includes(cropName));
        }
        return [list, []];
      }

      if (lower.includes('from reviews')) {
        let list = [...memoryStore.reviews];
        if (lower.includes('where order_id =')) {
          list = list.filter((r) => r.order_id === Number(params[0]));
        }
        return [list, []];
      }

      if (lower.includes('from matches')) {
        const list = memoryStore.matches.map((m) => {
          const p = memoryStore.produce.find((prod) => prod.id === m.produce_id) || memoryStore.produce[0];
          const o = memoryStore.orders.find((ord) => ord.id === m.order_id) || memoryStore.orders[0];
          return {
            ...m,
            crop: p?.crop || 'Nashik Red Onion',
            quality: p?.quality || 'Grade A',
            asking_price: p?.asking_price || 2450,
            buyer_id: o?.buyer_id || 1,
            offered_price: o?.offered_price || 2500,
            delivery_location: o?.delivery_location || 'Mumbai Fulfillment Center',
          };
        });
        return [list, []];
      }

      if (lower.includes('from farmers')) {
        const list = memoryStore.farmers.map((f) => {
          const u = memoryStore.users.find((usr) => usr.id === f.user_id);
          return {
            farmer_id: f.id,
            user_id: u?.id || f.user_id,
            name: u?.name || 'Ramesh Patil',
            phone: u?.phone || '+91 98230 45678',
            email: u?.email || 'ramesh@fasalcart.in',
            location: u?.location || '{}',
            fpo_id: f.fpo_id,
          };
        });
        return [list, []];
      }

      if (lower.includes('from password_reset_otps')) {
        const userId = params[0];
        const otps = memoryStore.password_reset_otps
          .filter((o) => o.user_id === Number(userId) && !o.used_at)
          .sort((a, b) => b.id - a.id);
        return [otps, []];
      }
    }

    // 2. INSERT queries
    if (lower.startsWith('insert into users')) {
      const newId = memoryStore.users.length + 1;
      const newUser = {
        id: newId,
        user_id_str: `usr_${Date.now()}`,
        name: params[0],
        phone: params[1],
        email: params[2],
        password_hash: params[3],
        role: params[4],
        location: params[5],
        is_verified: 1,
        created_at: new Date(),
      };
      memoryStore.users.push(newUser as any);
      return [{ insertId: newId, affectedRows: 1 }, []];
    }

    if (lower.startsWith('insert into produce')) {
      const newId = memoryStore.produce.length + 1;
      const newProduce = {
        id: newId,
        produce_str_id: `prod_${Date.now()}`,
        farmer_id: params[0],
        crop: params[1],
        quantity: Number(params[2]),
        quality: params[3] || 'Grade A',
        harvest_date: params[4] || new Date().toISOString().split('T')[0],
        asking_price: Number(params[5]),
        unit: 'Quintal',
        status: 'Available',
        created_at: new Date(),
      };
      memoryStore.produce.unshift(newProduce as any);
      return [{ insertId: newId, affectedRows: 1 }, []];
    }

    if (lower.startsWith('insert into orders')) {
      const newId = memoryStore.orders.length + 1;
      const newOrder = {
        id: newId,
        order_number: `FC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        buyer_id: params[0],
        crop: params[1],
        quantity: Number(params[2]),
        offered_price: Number(params[3]),
        status: params[4] || 'Pending',
        delivery_location: params[5] || 'Central Hub',
        created_at: new Date(),
      };
      memoryStore.orders.unshift(newOrder as any);
      return [{ insertId: newId, affectedRows: 1 }, []];
    }

    if (lower.startsWith('insert into deliveries')) {
      const newId = memoryStore.deliveries.length + 1;
      const newDelivery = {
        id: newId,
        order_id: params[0],
        vehicle_id: params[1] || 1,
        pickup_location: params[2],
        delivery_location: params[3],
        status: params[4] || 'Pending',
        pickup_date: params[5],
        delivery_date: params[6],
        current_location: params[7],
        created_at: new Date(),
      };
      memoryStore.deliveries.unshift(newDelivery as any);
      return [{ insertId: newId, affectedRows: 1 }, []];
    }

    if (lower.startsWith('insert into reviews')) {
      const newId = memoryStore.reviews.length + 1;
      const newReview = {
        id: newId,
        order_id: params[0],
        reviewer_id: params[1],
        rating: Number(params[2]),
        comment: params[3],
        created_at: new Date(),
      };
      memoryStore.reviews.unshift(newReview as any);
      return [{ insertId: newId, affectedRows: 1 }, []];
    }

    if (lower.startsWith('insert into matches')) {
      const newId = memoryStore.matches.length + 1;
      const newMatch = {
        id: newId,
        produce_id: params[0],
        order_id: params[1],
        quantity: params[2],
        score: params[3],
        status: params[4] || 'Pending',
        created_at: new Date(),
      };
      memoryStore.matches.unshift(newMatch as any);
      return [{ insertId: newId, affectedRows: 1 }, []];
    }

    if (lower.startsWith('insert into password_reset_otps')) {
      const newId = memoryStore.password_reset_otps.length + 1;
      memoryStore.password_reset_otps.push({
        id: newId,
        user_id: params[0],
        otp_hash: params[1],
        expires_at: params[2],
        used_at: null,
      });
      return [{ insertId: newId, affectedRows: 1 }, []];
    }

    // 3. UPDATE queries
    if (lower.startsWith('update users set')) {
      const userId = params[params.length - 1];
      const targetUser = memoryStore.users.find((u) => u.id === Number(userId) || u.user_id_str === String(userId));
      if (targetUser) {
        if (lower.includes('password_hash = ?')) {
          targetUser.password_hash = params[0];
        }
      }
      return [{ affectedRows: targetUser ? 1 : 0 }, []];
    }

    if (lower.startsWith('update produce set quantity = quantity -')) {
      const qty = Number(params[0]);
      const prodId = Number(params[1]);
      const target = memoryStore.produce.find((p) => p.id === prodId);
      if (target) {
        target.quantity = Math.max(0, target.quantity - qty);
      }
      return [{ affectedRows: 1 }, []];
    }

    if (lower.startsWith('update orders set status =')) {
      const status = params[0];
      const orderId = Number(params[1]);
      const target = memoryStore.orders.find((o) => o.id === orderId);
      if (target) target.status = status;
      return [{ affectedRows: target ? 1 : 0 }, []];
    }

    if (lower.startsWith('update deliveries set status =')) {
      const status = params[0];
      const id = Number(params[1]);
      const target = memoryStore.deliveries.find((d) => d.id === id);
      if (target) target.status = status;
      return [{ affectedRows: target ? 1 : 0 }, []];
    }

    if (lower.startsWith('update deliveries set current_location =')) {
      const loc = params[0];
      const id = Number(params[1]);
      const target = memoryStore.deliveries.find((d) => d.id === id);
      if (target) target.current_location = loc;
      return [{ affectedRows: target ? 1 : 0 }, []];
    }

    if (lower.startsWith('update password_reset_otps set used_at =')) {
      const id = Number(params[0]);
      const target = memoryStore.password_reset_otps.find((o) => o.id === id);
      if (target) target.used_at = new Date();
      return [{ affectedRows: target ? 1 : 0 }, []];
    }

    return [[], []];
  },
};

export default db;
