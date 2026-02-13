'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bus, Calendar, MapPin } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');

  const popularRoutes = [
    { from: 'Mumbai', to: 'Pune' },
    { from: 'Delhi', to: 'Jaipur' },
    { from: 'Bangalore', to: 'Hyderabad' },
    { from: 'Chennai', to: 'Bangalore' },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (from && to && date) {
      router.push(`/search?from=${from}&to=${to}&date=${date}`);
    }
  };

  const handleRouteClick = (route: { from: string; to: string }) => {
    setFrom(route.from);
    setTo(route.to);
  };

  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-blue-50">
      {/* Header */}
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bus className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-gray-800">BusBooking</h1>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => router.push('/manage-booking')}
              className="text-gray-700 hover:text-primary transition-colors"
            >
              Manage Booking
            </button>
            <button
              onClick={() => router.push('/admin')}
              className="text-gray-700 hover:text-primary transition-colors"
            >
              Admin
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            Book Bus Tickets Online
          </h2>
          <p className="text-xl text-gray-600">
            Find the best buses with real-time seat availability
          </p>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            {/* From */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                From
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  placeholder="Enter city"
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            {/* To */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                To
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="Enter city"
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Journey Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={today}
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>
          </div>

          <button type="submit" className="btn-primary w-full text-lg">
            Search Buses
          </button>
        </form>

        {/* Popular Routes */}
        <div className="mt-12">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            Popular Routes
          </h3>
          <div className="grid md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {popularRoutes.map((route, idx) => (
              <button
                key={idx}
                onClick={() => handleRouteClick(route)}
                className="card text-center hover:bg-gray-50 cursor-pointer"
              >
                <p className="font-semibold text-gray-800">{route.from}</p>
                <p className="text-2xl my-2">→</p>
                <p className="font-semibold text-gray-800">{route.to}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="mt-16 grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bus className="w-8 h-8 text-primary" />
            </div>
            <h4 className="font-bold text-lg mb-2">Wide Selection</h4>
            <p className="text-gray-600">Choose from 1000+ buses across India</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-secondary" />
            </div>
            <h4 className="font-bold text-lg mb-2">Real-time Availability</h4>
            <p className="text-gray-600">Live seat availability and instant booking</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8 text-green-600" />
            </div>
            <h4 className="font-bold text-lg mb-2">Easy Cancellation</h4>
            <p className="text-gray-600">Hassle-free cancellation and refund</p>
          </div>
        </div>
      </div>
    </div>
  );
}
