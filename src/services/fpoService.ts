import { MemberFarmer, SiloInventory, CropDemand, Order, ProduceListing } from '../types';
import { authService } from './authService';

export const fpoService = {
  /**
   * Fetch FPO executive summary stats
   */
  async getStats(fpoId: string = 'fpo_1'): Promise<{
    membersCount: number;
    totalAggregatedMT: number;
    totalCapacityMT: number;
    occupancyRate: string;
    totalDisbursedINR: number;
    escrowPendingINR: number;
    activeDealsCount: number;
    realizationLiftPercent: number;
  }> {
    try {
      const res = await fetch(`/api/v1/fpo/stats?fpoId=${encodeURIComponent(fpoId)}`, {
        headers: authService.getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        return data.data;
      }
    } catch (err) {
      console.warn('FPO stats fetch fallback:', err);
    }
    return {
      membersCount: 5,
      totalAggregatedMT: 1500,
      totalCapacityMT: 2200,
      occupancyRate: '68.2',
      totalDisbursedINR: 741000,
      escrowPendingINR: 1752750,
      activeDealsCount: 3,
      realizationLiftPercent: 24.2,
    };
  },

  /**
   * Fetch all Member Farmers for an FPO from MongoDB
   */
  async getMembers(fpoId: string = 'fpo_1', search?: string, payoutStatus?: string): Promise<MemberFarmer[]> {
    try {
      const params = new URLSearchParams({ fpoId });
      if (search) params.append('search', search);
      if (payoutStatus && payoutStatus !== 'All') params.append('payoutStatus', payoutStatus);

      const res = await fetch(`/api/v1/fpo/members?${params.toString()}`, {
        headers: authService.getAuthHeaders(),
      });

      if (res.ok) {
        const json = await res.json();
        const list = json.data || json.members || [];
        return list.map((m: any) => ({
          id: String(m.id || m._id),
          _id: String(m._id || m.id),
          fpoId: m.fpoId || fpoId,
          name: m.name,
          village: m.village || (m.location && m.location.villageOrCity) || 'Pimpalgaon Baswant',
          district: m.district || (m.location && m.location.district) || 'Nashik',
          state: m.state || (m.location && m.location.state) || 'Maharashtra',
          phone: m.phone || '+91 98230 45678',
          landAcres: Number(m.landAcres || 5.0),
          khasraNo: m.khasraNo || 'KH-101/A',
          crops: m.crops || 'Onion, Wheat',
          aggregatedQtyQtl: Number(m.aggregatedQtyQtl || 0),
          lastDepositDate: m.lastDepositDate || new Date().toISOString().split('T')[0],
          siloChamber: m.siloChamber || 'Silo Chamber 1',
          payoutStatus: (m.payoutStatus as any) || 'Pending Sale',
          payoutAmount: Number(m.payoutAmount || 0),
          kycVerified: Boolean(m.kycVerified !== false),
          bankAccount: m.bankAccount || {
            accountNumber: '918822001192',
            ifscCode: 'HDFC0001824',
            bankName: 'HDFC Bank Ltd',
            upiId: 'kisan@upi',
          },
        }));
      }
    } catch (err) {
      console.warn('FPO members fetch notice:', err);
    }
    return [];
  },

  /**
   * Add / Onboard a new Member Farmer to MongoDB
   */
  async addMember(member: Partial<MemberFarmer>, fpoId: string = 'fpo_1'): Promise<{ success: boolean; data?: MemberFarmer }> {
    try {
      const res = await fetch('/api/v1/fpo/members', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authService.getAuthHeaders(),
        },
        body: JSON.stringify({ ...member, fpoId }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        return { success: true, data: data.data };
      }
      return { success: false };
    } catch (err) {
      console.warn('FPO add member notice:', err);
      return { success: false };
    }
  },

  /**
   * Update Member Farmer details (KYC, Land, Crops, Payout Status) in MongoDB
   */
  async updateMember(memberId: string, updates: Partial<MemberFarmer>): Promise<{ success: boolean; data?: MemberFarmer }> {
    try {
      const res = await fetch(`/api/v1/fpo/members/${encodeURIComponent(memberId)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authService.getAuthHeaders(),
        },
        body: JSON.stringify(updates),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        return { success: true, data: data.data };
      }
      return { success: false };
    } catch (err) {
      console.warn('FPO update member notice:', err);
      return { success: false };
    }
  },

  /**
   * Remove / Delete Member Farmer
   */
  async deleteMember(memberId: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/v1/fpo/members/${encodeURIComponent(memberId)}`, {
        method: 'DELETE',
        headers: authService.getAuthHeaders(),
      });
      return res.ok;
    } catch (err) {
      console.warn('FPO delete member notice:', err);
      return false;
    }
  },

  /**
   * Fetch all Silo and Cold Storage Inventory from MongoDB
   */
  async getInventory(fpoId: string = 'fpo_1'): Promise<SiloInventory[]> {
    try {
      const res = await fetch(`/api/v1/fpo/inventory?fpoId=${encodeURIComponent(fpoId)}`, {
        headers: authService.getAuthHeaders(),
      });

      if (res.ok) {
        const json = await res.json();
        const list = json.data || [];
        return list.map((s: any) => ({
          id: String(s.id || s._id),
          _id: String(s._id || s.id),
          fpoId: s.fpoId || fpoId,
          name: s.name,
          type: s.type || 'Grain Aerated Silo',
          crop: s.crop,
          variety: s.variety || 'Standard Quality',
          currentOccupancyMT: Number(s.currentOccupancyMT || 0),
          totalCapacityMT: Number(s.totalCapacityMT || 500),
          temperatureC: Number(s.temperatureC || 22.0),
          humidityPercent: Number(s.humidityPercent || 55),
          qualityGrade: s.qualityGrade || 'Grade A (Export/Premium)',
          moisturePercent: Number(s.moisturePercent || 10.0),
          status: s.status || 'Optimal',
          batchNumber: s.batchNumber || 'BATCH-2026-01',
          lastInspectionDate: s.lastInspectionDate || new Date().toISOString(),
        }));
      }
    } catch (err) {
      console.warn('FPO inventory fetch notice:', err);
    }
    return [];
  },

  /**
   * Add a new Silo Chamber to MongoDB
   */
  async addInventory(silo: Partial<SiloInventory>, fpoId: string = 'fpo_1'): Promise<{ success: boolean; data?: SiloInventory }> {
    try {
      const res = await fetch('/api/v1/fpo/inventory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authService.getAuthHeaders(),
        },
        body: JSON.stringify({ ...silo, fpoId }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        return { success: true, data: data.data };
      }
      return { success: false };
    } catch (err) {
      console.warn('FPO add silo notice:', err);
      return { success: false };
    }
  },

  /**
   * Update Silo Chamber readings / occupancy / status in MongoDB
   */
  async updateInventory(siloId: string, updates: Partial<SiloInventory>): Promise<{ success: boolean; data?: SiloInventory }> {
    try {
      const res = await fetch(`/api/v1/fpo/inventory/${encodeURIComponent(siloId)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authService.getAuthHeaders(),
        },
        body: JSON.stringify(updates),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        return { success: true, data: data.data };
      }
      return { success: false };
    } catch (err) {
      console.warn('FPO update silo notice:', err);
      return { success: false };
    }
  },

  /**
   * Delete Silo Chamber
   */
  async deleteInventory(siloId: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/v1/fpo/inventory/${encodeURIComponent(siloId)}`, {
        method: 'DELETE',
        headers: authService.getAuthHeaders(),
      });
      return res.ok;
    } catch (err) {
      console.warn('FPO delete silo notice:', err);
      return false;
    }
  },

  /**
   * Allocate Pooled Lot to an Institutional Demand and create Escrow Contract in MongoDB
   */
  async allocateDemand(demandId: string, fpoId: string = 'fpo_1', fpoName: string = 'Sahyadri Agro Producers Co.', siloId?: string): Promise<{ success: boolean; message?: string; data?: any }> {
    try {
      const res = await fetch(`/api/v1/fpo/demands/${encodeURIComponent(demandId)}/allocate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authService.getAuthHeaders(),
        },
        body: JSON.stringify({ fpoId, fpoName, siloId }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        return { success: true, message: data.message, data: data.data };
      }
      return { success: false, message: data.message || 'Failed to allocate demand' };
    } catch (err: any) {
      console.warn('FPO allocate demand notice:', err);
      return { success: false, message: err.message };
    }
  },

  /**
   * Update Order status and logistics details in MongoDB
   */
  async updateOrderStatus(orderId: string, status: string, logisticsData?: { vehicleNumber?: string; driverName?: string; driverPhone?: string }): Promise<{ success: boolean; data?: any }> {
    try {
      const res = await fetch(`/api/v1/fpo/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authService.getAuthHeaders(),
        },
        body: JSON.stringify({ status, ...logisticsData }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        return { success: true, data: data.data };
      }
      return { success: false };
    } catch (err) {
      console.warn('FPO update order notice:', err);
      return { success: false };
    }
  },
};
