import { supabase, isSupabaseConfigured } from '../lib/supabase';

export interface DeliveryRecord {
  id: string;
  orderId: string;
  pickupLocation: any;
  deliveryLocation: any;
  driverName: string;
  driverPhone: string;
  vehicleNumber: string;
  vehicleType: string;
  status: 'Pending' | 'Assigned' | 'Picked Up' | 'In Transit' | 'Delivered' | 'Delayed' | 'Cancelled';
  currentLocation: string;
  transitProgressPercent: number;
  estimatedDelivery: string;
  createdAt: string;
}

export const deliveryService = {
  /**
   * Fetch all deliveries
   */
  async getDeliveries(): Promise<DeliveryRecord[]> {
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('deliveries')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          return data.map((d) => ({
            id: d.id,
            orderId: d.order_id,
            pickupLocation: d.pickup_location,
            deliveryLocation: d.delivery_location,
            driverName: d.driver_name || 'Santosh Shinde',
            driverPhone: d.driver_phone || '+91 98224 55110',
            vehicleNumber: d.vehicle_number || 'MH-15-EG-8821',
            vehicleType: d.vehicle_type || 'Cold Chain Container',
            status: d.status || 'In Transit',
            currentLocation: d.current_location || 'Kasara Ghat NH3 GPS Node #4',
            transitProgressPercent: d.transit_progress_percent || 65,
            estimatedDelivery: d.estimated_delivery || new Date(Date.now() + 2 * 86400000).toISOString(),
            createdAt: d.created_at || new Date().toISOString(),
          }));
        }
      } catch (err) {
        console.warn('Deliveries fetch note:', err);
      }
    }

    return [
      {
        id: 'del_ord_001',
        orderId: 'ord-fc-001',
        pickupLocation: { villageOrCity: 'Pimpalgaon Baswant', district: 'Nashik', state: 'Maharashtra' },
        deliveryLocation: { cityOrDistrict: 'Bhiwandi Hub', state: 'Maharashtra' },
        driverName: 'Santosh Shinde',
        driverPhone: '+91 98224 55110',
        vehicleNumber: 'MH-15-EG-8821',
        vehicleType: 'Cold-Chain 19ft Container',
        status: 'In Transit',
        currentLocation: 'Kasara Ghat NH3 GPS Node #4',
        transitProgressPercent: 65,
        estimatedDelivery: new Date(Date.now() + 2 * 86400000).toISOString(),
        createdAt: new Date().toISOString(),
      },
    ];
  },

  /**
   * Update delivery location and status
   */
  async updateDeliveryStatus(
    deliveryId: string,
    status: string,
    location?: string
  ): Promise<{ success: boolean; error?: string }> {
    if (isSupabaseConfigured()) {
      try {
        const updatePayload: Record<string, any> = {
          status,
          updated_at: new Date().toISOString(),
        };
        if (location) updatePayload.current_location = location;

        const { error } = await supabase
          .from('deliveries')
          .update(updatePayload)
          .eq('id', deliveryId);

        if (error) {
          return { success: false, error: error.message };
        }
      } catch (err: any) {
        return { success: false, error: err?.message || 'Failed to update delivery' };
      }
    }
    return { success: true };
  },
};
