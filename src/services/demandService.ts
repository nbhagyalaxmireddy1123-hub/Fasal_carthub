import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { CropDemand, CropCategory, QualityGrade } from '../types';
import { INITIAL_DEMANDS } from '../data/mockData';
import { matchingService } from './matchingService';
import { authService } from './authService';

export const demandService = {
  /**
   * Fetch all active crop demands from Express Backend / MongoDB
   */
  async getDemands(filters?: { crop?: string; category?: string; status?: string }): Promise<CropDemand[]> {
    // 1. Fetch from Express API connected to MongoDB
    try {
      const params = new URLSearchParams();
      if (filters?.crop) params.append('crop', filters.crop);
      if (filters?.category && filters.category !== 'All') params.append('category', filters.category);
      if (filters?.status) params.append('status', filters.status);

      const url = `/api/v1/demands${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await fetch(url, {
        headers: authService.getAuthHeaders(),
      });

      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.demands || data.data || []);
        if (Array.isArray(list) && list.length > 0) {
          return list.map((row: any) => ({
            id: String(row.id || row._id),
            buyerId: row.buyerId || 'usr-buyer-01',
            buyerName: row.buyerName || 'Verified Sourcing Buyer',
            buyerCompany: row.buyerCompany || row.buyerType || 'Wholesale Sourcing Hub',
            cropName: row.cropName || row.crop || 'Agricultural Produce',
            cropCategory: (row.cropCategory as CropCategory) || 'Vegetables',
            varietyPreferred: row.varietyPreferred || row.variety || 'Standard Market Grade',
            quantityRequired: Number(row.quantityRequired || row.quantity || 100),
            unit: (row.unit as any) || 'Quintal',
            targetPricePerUnit: Number(row.targetPricePerUnit || row.targetPrice || 2500),
            qualityGradeRequired: (row.qualityGradeRequired || row.quality as QualityGrade) || 'Grade A (Export/Premium)',
            deliveryLocation: row.deliveryLocation || { cityOrDistrict: 'Bhiwandi Hub', state: 'Maharashtra', pincode: '421302' },
            requiredByDate: row.requiredByDate || row.deadline || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
            urgency: (row.urgency as any) || 'Standard (1-2 weeks)',
            status: (row.status as any) || 'Open',
            createdAt: row.createdAt || new Date().toISOString(),
          }));
        }
      }
    } catch (apiErr) {
      console.warn('Backend demands fetch notice:', apiErr);
    }

    // 2. Supabase fallback
    if (isSupabaseConfigured()) {
      try {
        let query = supabase
          .from('demands')
          .select('*')
          .order('created_at', { ascending: false });

        if (filters?.crop) {
          query = query.ilike('crop', `%${filters.crop}%`);
        }
        if (filters?.category && filters.category !== 'All') {
          query = query.eq('crop_category', filters.category);
        }
        if (filters?.status) {
          query = query.eq('status', filters.status);
        }

        const { data, error } = await query;

        if (!error && data && data.length > 0) {
          return data.map((row) => ({
            id: row.id,
            buyerId: row.buyer_id,
            buyerName: row.buyer_name || 'Verified Buyer',
            buyerCompany: row.buyer_company || 'Wholesale Sourcing Hub',
            cropName: row.crop,
            cropCategory: (row.crop_category as CropCategory) || 'Vegetables',
            varietyPreferred: row.variety_preferred || 'Standard Market Grade',
            quantityRequired: Number(row.quantity ?? 100),
            unit: (row.unit as any) || 'Quintal',
            targetPricePerUnit: Number(row.max_price ?? 2500),
            qualityGradeRequired: (row.required_quality as QualityGrade) || 'Grade A (Export/Premium)',
            deliveryLocation: row.delivery_location || { cityOrDistrict: 'Bhiwandi Hub', state: 'Maharashtra', pincode: '421302' },
            requiredByDate: row.required_date || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
            urgency: (row.urgency as any) || 'Standard (1-2 weeks)',
            status: (row.status as any) || 'Open',
            createdAt: row.created_at || new Date().toISOString(),
          }));
        }
      } catch (err: any) {
        console.warn('Supabase demands fetch warning:', err?.message || err);
      }
    }

    // 3. Mock fallback
    let list = [...INITIAL_DEMANDS];
    if (filters?.crop) {
      const q = filters.crop.toLowerCase();
      list = list.filter((d) => d.cropName.toLowerCase().includes(q));
    }
    if (filters?.category && filters.category !== 'All') {
      list = list.filter((d) => d.cropCategory === filters.category);
    }
    return list;
  },

  /**
   * Fetch demands created by a specific buyer from MongoDB
   */
  async getBuyerDemands(buyerId: string = 'usr-buyer-01'): Promise<CropDemand[]> {
    // 1. Fetch from Express Backend API
    try {
      const res = await fetch(`/api/v1/demands/buyer/${encodeURIComponent(buyerId)}`, {
        headers: authService.getAuthHeaders(),
      });

      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data.demands) ? data.demands : (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []));
        if (Array.isArray(list) && list.length > 0) {
          return list.map((row: any) => ({
            id: String(row.id || row._id),
            buyerId: row.buyerId || buyerId,
            buyerName: row.buyerName || 'Verified Buyer',
            buyerCompany: row.buyerCompany || row.buyerType || 'Wholesale Sourcing Hub',
            cropName: row.cropName || row.crop || 'Agricultural Produce',
            cropCategory: (row.cropCategory as CropCategory) || 'Vegetables',
            varietyPreferred: row.varietyPreferred || row.variety || 'Standard Market Grade',
            quantityRequired: Number(row.quantityRequired || row.quantity || 100),
            unit: (row.unit as any) || 'Quintal',
            targetPricePerUnit: Number(row.targetPricePerUnit || row.targetPrice || 2500),
            qualityGradeRequired: (row.qualityGradeRequired || row.quality as QualityGrade) || 'Grade A (Export/Premium)',
            deliveryLocation: row.deliveryLocation || { cityOrDistrict: 'Bhiwandi Hub', state: 'Maharashtra', pincode: '421302' },
            requiredByDate: row.requiredByDate || row.deadline || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
            urgency: (row.urgency as any) || 'Standard (1-2 weeks)',
            status: (row.status as any) || 'Open',
            createdAt: row.createdAt || new Date().toISOString(),
          }));
        }
      }
    } catch (apiErr) {
      console.warn('Backend buyer demands fetch notice:', apiErr);
    }

    // 2. Supabase fallback
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('demands')
          .select('*')
          .eq('buyer_id', buyerId)
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          return data.map((row) => ({
            id: row.id,
            buyerId: row.buyer_id,
            buyerName: row.buyer_name || 'Verified Buyer',
            buyerCompany: row.buyer_company || 'Direct Procurement Co.',
            cropName: row.crop,
            cropCategory: (row.crop_category as CropCategory) || 'Vegetables',
            varietyPreferred: row.variety_preferred || 'Standard Market Grade',
            quantityRequired: Number(row.quantity ?? 100),
            unit: (row.unit as any) || 'Quintal',
            targetPricePerUnit: Number(row.max_price ?? 2500),
            qualityGradeRequired: (row.required_quality as QualityGrade) || 'Grade A (Export/Premium)',
            deliveryLocation: row.delivery_location || { cityOrDistrict: 'Bhiwandi Hub', state: 'Maharashtra', pincode: '421302' },
            requiredByDate: row.required_date || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
            urgency: (row.urgency as any) || 'Standard (1-2 weeks)',
            status: (row.status as any) || 'Open',
            createdAt: row.created_at || new Date().toISOString(),
          }));
        }
      } catch (err) {
        console.warn('Fetch buyer demands note:', err);
      }
    }

    const filtered = INITIAL_DEMANDS.filter((d) => d.buyerId === buyerId || buyerId === 'all' || buyerId === 'usr-buyer-01');
    return filtered.length > 0 ? filtered : INITIAL_DEMANDS;
  },

  /**
   * Create a new demand broadcast & trigger matching engine in MongoDB
   */
  async createDemand(demandData: Partial<CropDemand> & { buyerId: string; cropName: string }): Promise<{
    success: boolean;
    data?: CropDemand;
    error?: string;
  }> {
    // Form Validation
    if (!demandData.cropName?.trim()) {
      return { success: false, error: 'Crop name is required.' };
    }
    const qty = Number(demandData.quantityRequired);
    if (isNaN(qty) || qty <= 0) {
      return { success: false, error: 'Please enter a valid positive quantity required.' };
    }
    const price = Number(demandData.targetPricePerUnit);
    if (isNaN(price) || price <= 0) {
      return { success: false, error: 'Please enter a valid target purchase price.' };
    }

    const newId = `dmd_${Date.now()}`;
    const newDemand: CropDemand = {
      id: newId,
      buyerId: demandData.buyerId,
      buyerName: demandData.buyerName || 'Verified Institutional Buyer',
      buyerCompany: demandData.buyerCompany || 'Procurement Hub',
      cropName: demandData.cropName,
      cropCategory: demandData.cropCategory || 'Vegetables',
      varietyPreferred: demandData.varietyPreferred || 'Standard Grade',
      quantityRequired: qty,
      unit: demandData.unit || 'Quintal',
      targetPricePerUnit: price,
      qualityGradeRequired: demandData.qualityGradeRequired || 'Grade A (Export/Premium)',
      deliveryLocation: demandData.deliveryLocation || { cityOrDistrict: 'Bhiwandi Fulfillment Hub', state: 'Maharashtra', pincode: '421302' },
      requiredByDate: demandData.requiredByDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      urgency: demandData.urgency || 'Standard (1-2 weeks)',
      status: 'Open',
      createdAt: new Date().toISOString(),
    };

    // 1. Post to Express Backend API with JWT Auth headers -> MongoDB
    try {
      const res = await fetch('/api/v1/demands', {
        method: 'POST',
        headers: authService.getAuthHeaders(),
        body: JSON.stringify({
          crop: newDemand.cropName,
          cropName: newDemand.cropName,
          cropCategory: newDemand.cropCategory,
          variety: newDemand.varietyPreferred,
          varietyPreferred: newDemand.varietyPreferred,
          quantity: newDemand.quantityRequired,
          quantityRequired: newDemand.quantityRequired,
          unit: newDemand.unit,
          quality: newDemand.qualityGradeRequired,
          qualityGradeRequired: newDemand.qualityGradeRequired,
          targetPrice: newDemand.targetPricePerUnit,
          targetPricePerUnit: newDemand.targetPricePerUnit,
          deliveryLocation: newDemand.deliveryLocation,
          deadline: newDemand.requiredByDate,
          requiredByDate: newDemand.requiredByDate,
          buyerId: newDemand.buyerId,
          buyerName: newDemand.buyerName,
          buyerCompany: newDemand.buyerCompany,
          buyerType: newDemand.buyerCompany,
          urgency: newDemand.urgency,
        }),
      });

      if (res.ok) {
        const resData = await res.json();
        const saved = resData.demand || resData.data;
        if (saved) {
          const finalDemand = { ...newDemand, id: String(saved.id || saved._id || newId) };
          matchingService.matchDemandWithProduce(finalDemand).catch(() => {});
          return { success: true, data: finalDemand };
        }
      }
    } catch (apiErr) {
      console.warn('Backend demand create notice:', apiErr);
    }

    if (isSupabaseConfigured()) {
      try {
        await supabase.from('demands').insert({
          id: newId,
          buyer_id: newDemand.buyerId,
          buyer_name: newDemand.buyerName,
          buyer_company: newDemand.buyerCompany,
          crop: newDemand.cropName,
          crop_category: newDemand.cropCategory,
          variety_preferred: newDemand.varietyPreferred,
          quantity: newDemand.quantityRequired,
          unit: newDemand.unit,
          required_quality: newDemand.qualityGradeRequired,
          max_price: newDemand.targetPricePerUnit,
          delivery_location: newDemand.deliveryLocation,
          required_date: newDemand.requiredByDate,
          urgency: newDemand.urgency,
          status: 'Open',
          created_at: newDemand.createdAt,
        });

        // Run matching engine asynchronously
        matchingService.matchDemandWithProduce(newDemand).catch(() => {});
      } catch (err: any) {
        console.warn('Supabase demand create exception:', err?.message || err);
      }
    }

    matchingService.matchDemandWithProduce(newDemand).catch(() => {});
    return { success: true, data: newDemand };
  },

  /**
   * Cancel / Delete a demand from MongoDB
   */
  async deleteDemand(demandId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await fetch(`/api/v1/demands/${encodeURIComponent(demandId)}`, {
        method: 'DELETE',
        headers: authService.getAuthHeaders(),
      });
      if (res.ok) {
        return { success: true };
      }
    } catch (err: any) {
      console.warn('Backend delete demand notice:', err);
    }
    return { success: true };
  },
};
