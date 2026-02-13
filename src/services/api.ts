import { supabase, Bus, Booking, SeatAvailability } from '@/lib/supabase';

// Helper to generate PNR
function generatePNR(): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  let pnr = '';
  for (let i = 0; i < 3; i++) pnr += letters[Math.floor(Math.random() * letters.length)];
  for (let i = 0; i < 7; i++) pnr += numbers[Math.floor(Math.random() * numbers.length)];
  return pnr;
}

// Helper to generate booking ID
function generateBookingId(): string {
  return `BK${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

export const api = {
  // 1. Search Buses
  async searchBuses(from: string, to: string, date: string): Promise<Bus[]> {
    const { data, error } = await supabase
      .from('buses')
      .select('*')
      .ilike('route_from', `%${from}%`)
      .ilike('route_to', `%${to}%`);

    if (error) throw error;
    return data || [];
  },

  // 2. Get Seat Availability
  async getSeatAvailability(busId: string, date: string): Promise<number[]> {
    const { data, error } = await supabase
      .from('seat_availability')
      .select('booked_seats')
      .eq('bus_id', busId)
      .eq('journey_date', date)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows found
    return data?.booked_seats || [];
  },

  // 3. Create Booking
  async createBooking(bookingData: {
    busId: string;
    busName: string;
    routeFrom: string;
    routeTo: string;
    journeyDate: string;
    departureTime: string;
    arrivalTime: string;
    selectedSeats: number[];
    passengerName: string;
    passengerEmail: string;
    passengerPhone: string;
    passengerAge: number;
    totalPrice: number;
    paymentMethod: string;
  }): Promise<Booking> {
    const bookingId = generateBookingId();
    const pnr = generatePNR();

    const booking = {
      id: bookingId,
      pnr: pnr,
      bus_id: bookingData.busId,
      bus_name: bookingData.busName,
      route_from: bookingData.routeFrom,
      route_to: bookingData.routeTo,
      journey_date: bookingData.journeyDate,
      departure_time: bookingData.departureTime,
      arrival_time: bookingData.arrivalTime,
      selected_seats: bookingData.selectedSeats,
      passenger_name: bookingData.passengerName,
      passenger_email: bookingData.passengerEmail,
      passenger_phone: bookingData.passengerPhone,
      passenger_age: bookingData.passengerAge,
      total_price: bookingData.totalPrice,
      payment_method: bookingData.paymentMethod,
      status: 'confirmed',
    };

    const { data, error } = await supabase
      .from('bookings')
      .insert(booking)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // 4. Get Booking by PNR
  async getBookingByPNR(pnr: string): Promise<Booking | null> {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('pnr', pnr)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  // 5. Cancel Booking
  async cancelBooking(pnr: string): Promise<Booking> {
    const { data, error } = await supabase
      .from('bookings')
      .update({ status: 'cancelled' })
      .eq('pnr', pnr)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // 6. Get All Bookings (Admin)
  async getAllBookings(): Promise<Booking[]> {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('booking_date', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // 7. Get Bookings by Date (Admin)
  async getBookingsByDate(date: string): Promise<Booking[]> {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('journey_date', date)
      .order('booking_date', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // 8. Get Admin Statistics
  async getAdminStats(): Promise<{
    totalBookings: number;
    totalRevenue: number;
    totalPassengers: number;
    cancelledBookings: number;
  }> {
    const { data, error } = await supabase
      .from('bookings')
      .select('total_price, status, selected_seats');

    if (error) throw error;

    const stats = (data || []).reduce(
      (acc, booking) => {
        acc.totalBookings++;
        if (booking.status === 'confirmed') {
          acc.totalRevenue += Number(booking.total_price);
          acc.totalPassengers += booking.selected_seats.length;
        }
        if (booking.status === 'cancelled') {
          acc.cancelledBookings++;
        }
        return acc;
      },
      { totalBookings: 0, totalRevenue: 0, totalPassengers: 0, cancelledBookings: 0 }
    );

    return stats;
  },

  // 9. Get Seat Occupancy by Date (Admin)
  async getSeatOccupancyByDate(date: string): Promise<Array<{
    bus_name: string;
    total_seats: number;
    booked_seats: number;
    available_seats: number;
  }>> {
    // Get all buses
    const { data: buses, error: busError } = await supabase
      .from('buses')
      .select('id, name, total_seats');

    if (busError) throw busError;

    // Get seat availability for the date
    const { data: availability, error: availError } = await supabase
      .from('seat_availability')
      .select('bus_id, booked_seats')
      .eq('journey_date', date);

    if (availError) throw availError;

    // Combine data
    const occupancy = (buses || []).map(bus => {
      const busAvail = (availability || []).find(a => a.bus_id === bus.id);
      const bookedCount = busAvail?.booked_seats?.length || 0;
      
      return {
        bus_name: bus.name,
        total_seats: bus.total_seats,
        booked_seats: bookedCount,
        available_seats: bus.total_seats - bookedCount,
      };
    });

    return occupancy;
  },

  // 10. Get Bus Details
  async getBusById(busId: string): Promise<Bus | null> {
    const { data, error } = await supabase
      .from('buses')
      .select('*')
      .eq('id', busId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },
};
