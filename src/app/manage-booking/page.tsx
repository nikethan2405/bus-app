'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/services/api';
import { Booking } from '@/lib/supabase';
import { ArrowLeft, Search, XCircle } from 'lucide-react';

export default function ManageBooking() {
  const router = useRouter();
  const [pnr, setPnr] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api.getBookingByPNR(pnr.toUpperCase());
      if (data) {
        setBooking(data);
      } else {
        setError('No booking found with this PNR');
        setBooking(null);
      }
    } catch (err) {
      setError('Error fetching booking details');
      setBooking(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!booking) return;

    // Check if journey date is in the future
    const journeyDate = new Date(booking.journey_date);
    const now = new Date();
    
    if (journeyDate < now) {
      alert('Cannot cancel past bookings');
      return;
    }

    // Check if cancellation is at least 2 hours before departure
    const departureDateTime = new Date(`${booking.journey_date}T${booking.departure_time}`);
    const twoHoursBeforeDeparture = new Date(departureDateTime.getTime() - 2 * 60 * 60 * 1000);
    
    if (now > twoHoursBeforeDeparture) {
      alert('Cancellation must be done at least 2 hours before departure');
      return;
    }

    if (!confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await api.cancelBooking(booking.pnr);
      alert('Booking cancelled successfully. Refund will be processed in 5-7 working days.');
      setBooking({ ...booking, status: 'cancelled' });
    } catch (error) {
      alert('Failed to cancel booking. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-gray-700 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Home
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Manage Your Booking</h1>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="bg-white rounded-lg shadow-md p-6 mb-8">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Enter PNR Number
          </label>
          <div className="flex gap-4">
            <input
              type="text"
              value={pnr}
              onChange={(e) => setPnr(e.target.value.toUpperCase())}
              placeholder="e.g., ABC1234567"
              className="input-field flex-1"
              required
              maxLength={10}
            />
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Searching...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Search
                </>
              )}
            </button>
          </div>
          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
        </form>

        {/* Booking Details */}
        {booking && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Booking Details</h2>
                <p className="text-lg text-gray-600 mt-1">PNR: {booking.pnr}</p>
              </div>
              <span
                className={`px-4 py-2 rounded-full text-sm font-semibold ${
                  booking.status === 'confirmed'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {booking.status.toUpperCase()}
              </span>
            </div>

            {/* Journey Info */}
            <div className="mb-6 pb-6 border-b">
              <h3 className="font-bold mb-3">Journey Information</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Bus Name</p>
                  <p className="font-semibold">{booking.bus_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Route</p>
                  <p className="font-semibold">
                    {booking.route_from} → {booking.route_to}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Journey Date</p>
                  <p className="font-semibold">
                    {new Date(booking.journey_date).toLocaleDateString('en-IN', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Departure Time</p>
                  <p className="font-semibold">{booking.departure_time}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Seat Numbers</p>
                  <p className="font-semibold">{booking.selected_seats.join(', ')}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Amount</p>
                  <p className="font-semibold text-primary text-lg">₹{booking.total_price}</p>
                </div>
              </div>
            </div>

            {/* Passenger Info */}
            <div className="mb-6 pb-6 border-b">
              <h3 className="font-bold mb-3">Passenger Information</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-semibold">{booking.passenger_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-semibold">{booking.passenger_email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-semibold">{booking.passenger_phone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Age</p>
                  <p className="font-semibold">{booking.passenger_age} years</p>
                </div>
              </div>
            </div>

            {/* Cancellation */}
            {booking.status === 'confirmed' && (
              <div>
                <h3 className="font-bold mb-3">Cancellation</h3>
                <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-4">
                  <p className="text-sm text-gray-700">
                    <strong>Cancellation Policy:</strong>
                  </p>
                  <ul className="text-sm text-gray-700 mt-2 space-y-1 list-disc list-inside">
                    <li>Cancellation allowed up to 2 hours before departure</li>
                    <li>Refund will be processed within 5-7 working days</li>
                    <li>Cancellation charges: 10% of ticket price</li>
                  </ul>
                </div>
                <button
                  onClick={handleCancel}
                  className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors flex items-center gap-2"
                >
                  <XCircle className="w-5 h-5" />
                  Cancel Booking
                </button>
              </div>
            )}

            {booking.status === 'cancelled' && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4">
                <p className="text-sm text-gray-700">
                  This booking has been cancelled. Refund will be processed within 5-7 working days.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
