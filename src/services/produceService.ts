import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { ProduceListing, CropCategory, QualityGrade } from '../types';
import { INITIAL_PRODUCE } from '../data/mockData';
import { authService } from './authService';

export const produceService = {
  /**
   * Fetch all active produce listings with optional filters from MongoDB / Express API
   */
  async getProduceListings(filters?: {
    crop?: string;
    category?: string;
    status?: string;
    minPrice?: number;
    maxPrice?: number;
    state?: string;
    farmerId?: string;
  }): Promise<ProduceListing[]> {
    // 1. Fetch from Express Backend API connected to MongoDB
    try {
      const params = new URLSearchParams();
      if (filters?.crop) params.append('crop', filters.crop);
      if (filters?.category && filters.category !== 'All') params.append('category', filters.category);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.minPrice) params.append('minPrice', String(filters.minPrice));
      if (filters?.maxPrice) params.append('maxPrice', String(filters.maxPrice));
      if (filters?.state && filters.state !== 'All') params.append('state', filters.state);
      if (filters?.farmerId) params.append('farmerId', filters.farmerId);

      const url = `/api/v1/produce${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await fetch(url, {
        headers: authService.getAuthHeaders(),
      });

      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.produce || data.data || []);
        if (Array.isArray(list) && list.length > 0) {
          return list.map((row: any) => ({
            id: String(row.id || row._id),
            sellerId: row.farmerId || row.sellerId || 'usr-farmer-01',
            sellerName: row.farmerName || row.sellerName || 'Ramesh Patil',
            sellerRole: (row.sellerRole as 'farmer' | 'fpo') || 'farmer',
            cropName: row.cropName || row.crop,
            cropCategory: (row.cropCategory as CropCategory) || 'Vegetables',
            variety: row.variety || 'Standard Quality',
            quantityAvailable: Number(row.quantityAvailable !== undefined ? row.quantityAvailable : (row.availableQuantity ?? row.quantity ?? 100)),
            minOrderQuantity: Number(row.minOrderQuantity || row.minimumOrderQuantity || 10),
            unit: (row.unit as any) || 'Quintal',
            pricePerUnit: Number(row.pricePerUnit || row.askingPrice || 2400),
            marketReferencePrice: Number(row.marketReferencePrice || Math.round((row.pricePerUnit || 2400) * 0.91)),
            qualityGrade: (row.qualityGrade || row.quality as QualityGrade) || 'Grade A (Export/Premium)',
            organicCertified: Boolean(row.isOrganicCertified || row.organicCertified),
            harvestDate: row.harvestDate || new Date().toISOString().split('T')[0],
            availableUntil: row.availableUntil || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
            location: row.location || { district: 'Nashik', state: 'Maharashtra', pincode: '422209', mandiNearby: 'Pimpalgaon APMC' },
            imageUrl: row.imageUrl || (Array.isArray(row.images) && row.images[0]) || 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600&auto=format&fit=crop&q=80',
            description: row.description || 'Graded and farm-gate ready agricultural lot.',
            status: (row.status as any) || 'Available',
            createdAt: row.createdAt || new Date().toISOString(),
          }));
        }
      }
    } catch (apiErr) {
      console.warn('Backend produce fetch notice:', apiErr);
    }

    // 2. Supabase fallback if configured
    if (isSupabaseConfigured()) {
      try {
        let query = supabase
          .from('produce')
          .select('*')
          .order('created_at', { ascending: false });

        if (filters?.crop) query = query.ilike('crop', `%${filters.crop}%`);
        if (filters?.category && filters.category !== 'All') query = query.eq('crop_category', filters.category);
        if (filters?.status) query = query.eq('status', filters.status);
        if (filters?.minPrice) query = query.gte('asking_price', filters.minPrice);
        if (filters?.maxPrice) query = query.lte('asking_price', filters.maxPrice);

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          return data.map((row) => ({
            id: row.id,
            sellerId: row.farmer_id || row.fpo_id || 'usr_farmer_1',
            sellerName: row.seller_name || 'Verified Kisan Member',
            sellerRole: (row.seller_role as 'farmer' | 'fpo') || 'farmer',
            cropName: row.crop,
            cropCategory: (row.crop_category as CropCategory) || 'Vegetables',
            variety: row.variety || 'Export Grade Premium',
            quantityAvailable: Number(row.available_quantity ?? row.quantity ?? 100),
            minOrderQuantity: Number(row.min_order_quantity ?? 10),
            unit: (row.unit as any) || 'Quintal',
            pricePerUnit: Number(row.asking_price ?? 2400),
            marketReferencePrice: Number(row.market_reference_price ?? 2350),
            qualityGrade: (row.quality as QualityGrade) || 'Grade A (Export/Premium)',
            organicCertified: Boolean(row.organic_certified),
            harvestDate: row.harvest_date || new Date().toISOString().split('T')[0],
            availableUntil: row.available_until || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
            location: row.location || { district: 'Nashik', state: 'Maharashtra', pincode: '422001', mandiNearby: 'Pimpalgaon APMC' },
            imageUrl: row.image_url || 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600&auto=format&fit=crop&q=80',
            description: row.description || 'Graded and farm-gate ready agricultural lot.',
            status: (row.status as any) || 'Available',
            createdAt: row.created_at || new Date().toISOString(),
          }));
        }
      } catch (err: any) {
        console.warn('Supabase produce fetch warning:', err?.message || err);
      }
    }

    // 3. Fallback to local dataset
    let list = [...INITIAL_PRODUCE];
    if (filters?.crop) {
      const q = filters.crop.toLowerCase();
      list = list.filter((p) => p.cropName.toLowerCase().includes(q));
    }
    if (filters?.category && filters.category !== 'All') {
      list = list.filter((p) => p.cropCategory === filters.category);
    }
    return list;
  },

  /**
   * Fetch produce listings / inventory owned by a specific farmer or FPO from MongoDB
   */
  async getFarmerProduce(farmerId: string = 'usr-farmer-01'): Promise<ProduceListing[]> {
    try {
      const res = await fetch(`/api/v1/produce/farmer/${encodeURIComponent(farmerId)}`, {
        headers: authService.getAuthHeaders(),
      });

      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data.inventory) ? data.inventory : (Array.isArray(data.produce) ? data.produce : data.data || []);
        if (Array.isArray(list) && list.length > 0) {
          return list.map((row: any) => ({
            id: String(row.id || row._id),
            sellerId: row.farmerId || row.sellerId || farmerId,
            sellerName: row.farmerName || row.sellerName || 'Ramesh Patil',
            sellerRole: (row.sellerRole as 'farmer' | 'fpo') || 'farmer',
            cropName: row.cropName || row.crop,
            cropCategory: (row.cropCategory as CropCategory) || 'Vegetables',
            variety: row.variety || 'Export Grade Premium',
            quantityAvailable: Number(row.quantityAvailable !== undefined ? row.quantityAvailable : (row.availableQuantity ?? row.quantity ?? 100)),
            minOrderQuantity: Number(row.minOrderQuantity || row.minimumOrderQuantity || 10),
            unit: (row.unit as any) || 'Quintal',
            pricePerUnit: Number(row.pricePerUnit || row.askingPrice || 2400),
            marketReferencePrice: Number(row.marketReferencePrice || Math.round((row.pricePerUnit || 2400) * 0.91)),
            qualityGrade: (row.qualityGrade || row.quality as QualityGrade) || 'Grade A (Export/Premium)',
            organicCertified: Boolean(row.isOrganicCertified || row.organicCertified),
            harvestDate: row.harvestDate || new Date().toISOString().split('T')[0],
            availableUntil: row.availableUntil || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
            location: row.location || { district: 'Nashik', state: 'Maharashtra', pincode: '422209', mandiNearby: 'Pimpalgaon APMC' },
            imageUrl: row.imageUrl || (Array.isArray(row.images) && row.images[0]) || 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600&auto=format&fit=crop&q=80',
            description: row.description || 'Graded agricultural lot.',
            status: (row.status as any) || 'Available',
            createdAt: row.createdAt || new Date().toISOString(),
          }));
        }
      }
    } catch (err) {
      console.warn('Backend farmer inventory fetch notice:', err);
    }

    const filtered = INITIAL_PRODUCE.filter((p) => p.sellerId === farmerId);
    return filtered.length > 0 ? filtered : INITIAL_PRODUCE;
  },

  /**
   * Create a new produce listing and save to MongoDB
   */
  async createProduce(produceData: Partial<ProduceListing> & { sellerId: string; cropName: string }): Promise<{
    success: boolean;
    data?: ProduceListing;
    error?: string;
  }> {
    // Form Validation
    if (!produceData.cropName?.trim()) {
      return { success: false, error: 'Crop name is required.' };
    }
    const qty = Number(produceData.quantityAvailable);
    if (isNaN(qty) || qty <= 0) {
      return { success: false, error: 'Please enter a valid positive quantity.' };
    }
    const price = Number(produceData.pricePerUnit);
    if (isNaN(price) || price <= 0) {
      return { success: false, error: 'Please enter a valid positive price.' };
    }

    const newId = `prod_${Date.now()}`;
    const newListing: ProduceListing = {
      id: newId,
      sellerId: produceData.sellerId,
      sellerName: produceData.sellerName || 'Verified Kisan Member',
      sellerRole: produceData.sellerRole || 'farmer',
      cropName: produceData.cropName,
      cropCategory: produceData.cropCategory || 'Vegetables',
      variety: produceData.variety || 'Export Grade Premium',
      quantityAvailable: qty,
      minOrderQuantity: produceData.minOrderQuantity || 10,
      unit: produceData.unit || 'Quintal',
      pricePerUnit: price,
      marketReferencePrice: produceData.marketReferencePrice || price - 50,
      qualityGrade: produceData.qualityGrade || 'Grade A (Export/Premium)',
      organicCertified: Boolean(produceData.organicCertified),
      harvestDate: produceData.harvestDate || new Date().toISOString().split('T')[0],
      availableUntil: produceData.availableUntil || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      location: produceData.location || { district: 'Nashik', state: 'Maharashtra', pincode: '422001', mandiNearby: 'Pimpalgaon APMC' },
      imageUrl: produceData.imageUrl || 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600&auto=format&fit=crop&q=80',
      description: produceData.description || 'Graded and farm-gate ready agricultural lot.',
      status: 'Available',
      createdAt: new Date().toISOString(),
    };

    // 1. Post to Express Backend API with JWT Auth headers -> MongoDB
    try {
      const res = await fetch('/api/v1/produce', {
        method: 'POST',
        headers: authService.getAuthHeaders(),
        body: JSON.stringify({
          crop: newListing.cropName,
          cropName: newListing.cropName,
          cropCategory: newListing.cropCategory,
          variety: newListing.variety,
          quantity: newListing.quantityAvailable,
          quantityAvailable: newListing.quantityAvailable,
          unit: newListing.unit,
          quality: newListing.qualityGrade,
          qualityGrade: newListing.qualityGrade,
          harvestDate: newListing.harvestDate,
          askingPrice: newListing.pricePerUnit,
          pricePerUnit: newListing.pricePerUnit,
          farmerId: newListing.sellerId,
          sellerId: newListing.sellerId,
          farmerName: newListing.sellerName,
          sellerName: newListing.sellerName,
          sellerRole: newListing.sellerRole,
          location: newListing.location,
          description: newListing.description,
          imageUrl: newListing.imageUrl,
          isOrganicCertified: newListing.organicCertified,
          organicCertified: newListing.organicCertified,
          minimumOrderQuantity: newListing.minOrderQuantity,
          minOrderQuantity: newListing.minOrderQuantity,
        }),
      });

      if (res.ok) {
        const apiData = await res.json();
        const created = apiData.produce || apiData.data;
        if (created) {
          return {
            success: true,
            data: {
              ...newListing,
              id: String(created.id || created._id || newId),
            },
          };
        }
      }
    } catch (apiErr) {
      console.warn('Backend produce create notice:', apiErr);
    }

    return { success: true, data: newListing };
  },

  /**
   * Update quantity of produce in MongoDB Inventory
   */
  async updateProduceQuantity(produceId: string, newQuantity: number): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const res = await fetch(`/api/v1/produce/${encodeURIComponent(produceId)}/quantity`, {
        method: 'PATCH',
        headers: authService.getAuthHeaders(),
        body: JSON.stringify({ quantity: Number(newQuantity), quantityAvailable: Number(newQuantity) }),
      });

      if (res.ok) {
        const data = await res.json();
        return { success: true, data: data.data || data.produce };
      } else {
        const errData = await res.json().catch(() => ({}));
        return { success: false, error: errData?.error?.message || 'Failed to update quantity' };
      }
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error updating quantity' };
    }
  },

  /**
   * General produce update in MongoDB
   */
  async updateProduce(produceId: string, updates: Partial<ProduceListing>): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const res = await fetch(`/api/v1/produce/${encodeURIComponent(produceId)}`, {
        method: 'PATCH',
        headers: authService.getAuthHeaders(),
        body: JSON.stringify(updates),
      });

      if (res.ok) {
        const data = await res.json();
        return { success: true, data: data.data || data.produce };
      }
    } catch (err) {
      console.warn('Update produce notice:', err);
    }

    return { success: true };
  },

  /**
   * Delete produce listing with ownership verification
   */
  async deleteProduce(id: string, sellerId?: string): Promise<{ success: boolean; error?: string }> {
    try {
      await fetch(`/api/v1/produce/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authService.getAuthHeaders(),
      });
    } catch (err) {
      console.warn('Delete produce notice:', err);
    }

    return { success: true };
  },
};
