'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/services/api';
import { Booking } from '@/lib/supabase';
import { ArrowLeft, Calendar, DollarSign, Users, TrendingUp, Bus } from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    totalPassengers: 0,
    cancelledBookings: 0,
  });
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [occupancy, setOccupancy] = useState<Array<{
    bus_name: string;
    total_seats: number;
    booked_seats: number;
    available_seats: number;
  }>>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'occupancy'>('overview');

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsData, bookingsData, occupancyData] = await Promise.all([
        api.getAdminStats(),
        api.getBookingsByDate(selectedDate),
        api.getSeatOccupancyByDate(selectedDate),
      ]);
      setStats(statsData);
      setBookings(bookingsData);
      setOccupancy(occupancyData);
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/')}
                className="flex items-center gap-2 text-gray-700 hover:text-primary transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                Back
              </button>
              <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-600" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input-field"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 font-semibold border-b-2 transition-colors ${
                activeTab === 'overview'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`py-4 font-semibold border-b-2 transition-colors ${
                activeTab === 'bookings'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              Bookings
            </button>
            <button
              onClick={() => setActiveTab('occupancy')}
              className={`py-4 font-semibold border-b-2 transition-colors ${
                activeTab === 'occupancy'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              Seat Occupancy
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Stats Cards */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-gray-600">Total Bookings</p>
                  <Calendar className="w-8 h-8 text-blue-600" />
                </div>
                <p className="text-3xl font-bold text-gray-800">{stats.totalBookings}</p>
                <p className="text-sm text-gray-500 mt-1">All time</p>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-gray-600">Total Revenue</p>
                  <DollarSign className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-3xl font-bold text-gray-800">₹{stats.totalRevenue.toLocaleString()}</p>
                <p className="text-sm text-gray-500 mt-1">All time</p>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-gray-600">Total Passengers</p>
                  <Users className="w-8 h-8 text-purple-600" />
                </div>
                <p className="text-3xl font-bold text-gray-800">{stats.totalPassengers}</p>
                <p className="text-sm text-gray-500 mt-1">Confirmed bookings</p>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-gray-600">Cancellations</p>
                  <TrendingUp className="w-8 h-8 text-red-600" />
                </div>
                <p className="text-3xl font-bold text-gray-800">{stats.cancelledBookings}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {stats.totalBookings > 0
                    ? `${((stats.cancelledBookings / stats.totalBookings) * 100).toFixed(1)}%`
                    : '0%'}{' '}
                  rate
                </p>
              </div>
            </div>

            {/* Today's Bookings Summary */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4">
                Bookings for {new Date(selectedDate).toLocaleDateString('en-IN', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <p className="text-gray-600 mb-1">Total Bookings</p>
                  <p className="text-2xl font-bold">{bookings.length}</p>
                </div>
                <div>
                  <p className="text-gray-600 mb-1">Confirmed</p>
                  <p className="text-2xl font-bold text-green-600">
                    {bookings.filter(b => b.status === 'confirmed').length}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 mb-1">Cancelled</p>
                  <p className="text-2xl font-bold text-red-600">
                    {bookings.filter(b => b.status === 'cancelled').length}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Bookings Tab */}
        {activeTab === 'bookings' && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold">
                All Bookings for {new Date(selectedDate).toLocaleDateString('en-IN', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </h2>
              <p className="text-gray-600 mt-1">{bookings.length} total bookings</p>
            </div>
            {bookings.length === 0 ? (
              <div className="p-12 text-center text-gray-600">
                No bookings found for this date
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">PNR</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Passenger</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Bus</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Route</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Seats</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {bookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium">{booking.pnr}</td>
                        <td className="px-6 py-4 text-sm">
                          <div>
                            <p className="font-semibold">{booking.passenger_name}</p>
                            <p className="text-gray-600 text-xs">{booking.passenger_phone}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm">{booking.bus_name}</td>
                        <td className="px-6 py-4 text-sm">
                          {booking.route_from} → {booking.route_to}
                        </td>
                        <td className="px-6 py-4 text-sm">{booking.selected_seats.join(', ')}</td>
                        <td className="px-6 py-4 text-sm font-semibold">₹{booking.total_price}</td>
                        <td className="px-6 py-4 text-sm">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              booking.status === 'confirmed'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {booking.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Occupancy Tab */}
        {activeTab === 'occupancy' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-6">
              Seat Occupancy for {new Date(selectedDate).toLocaleDateString('en-IN', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </h2>
            {occupancy.length === 0 ? (
              <div className="text-center text-gray-600 py-12">
                No occupancy data available for this date
              </div>
            ) : (
              <div className="space-y-4">
                {occupancy.map((bus, idx) => {
                  const occupancyRate = (bus.booked_seats / bus.total_seats) * 100;
                  return (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Bus className="w-6 h-6 text-gray-600" />
                          <h3 className="font-bold text-lg">{bus.bus_name}</h3>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">Occupancy</p>
                          <p className="text-xl font-bold">{occupancyRate.toFixed(0)}%</p>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-6 mb-2">
                        <div
                          className={`h-6 rounded-full transition-all ${
                            occupancyRate > 80
                              ? 'bg-red-600'
                              : occupancyRate > 50
                              ? 'bg-yellow-500'
                              : 'bg-green-500'
                          }`}
                          style={{ width: `${occupancyRate}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Booked: {bus.booked_seats}</span>
                        <span>Available: {bus.available_seats}</span>
                        <span>Total: {bus.total_seats}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
