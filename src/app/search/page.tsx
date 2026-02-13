'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/services/api';
import { Bus as BusType } from '@/lib/supabase';
import { ArrowLeft, Clock, Star, Wifi, Zap, Users } from 'lucide-react';

function SearchResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const date = searchParams.get('date') || '';

  const [buses, setBuses] = useState<BusType[]>([]);
  const [filteredBuses, setFilteredBuses] = useState<BusType[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    busType: 'all',
    priceRange: 'all',
    departureTime: 'all',
  });

  useEffect(() => {
    loadBuses();
  }, [from, to]);

  useEffect(() => {
    applyFilters();
  }, [buses, filters]);

  const loadBuses = async () => {
    try {
      setLoading(true);
      const data = await api.searchBuses(from, to, date);
      setBuses(data);
    } catch (error) {
      console.error('Error loading buses:', error);
      alert('Failed to load buses');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...buses];

    // Bus Type Filter
    if (filters.busType !== 'all') {
      filtered = filtered.filter(bus => bus.bus_type === filters.busType);
    }

    // Price Range Filter
    if (filters.priceRange !== 'all') {
      if (filters.priceRange === 'low') {
        filtered = filtered.filter(bus => bus.price < 500);
      } else if (filters.priceRange === 'medium') {
        filtered = filtered.filter(bus => bus.price >= 500 && bus.price < 800);
      } else if (filters.priceRange === 'high') {
        filtered = filtered.filter(bus => bus.price >= 800);
      }
    }

    // Departure Time Filter
    if (filters.departureTime !== 'all') {
      filtered = filtered.filter(bus => {
        const hour = parseInt(bus.departure_time.split(':')[0]);
        if (filters.departureTime === 'morning') return hour >= 6 && hour < 12;
        if (filters.departureTime === 'afternoon') return hour >= 12 && hour < 18;
        if (filters.departureTime === 'evening') return hour >= 18 && hour < 22;
        if (filters.departureTime === 'night') return hour >= 22 || hour < 6;
        return true;
      });
    }

    setFilteredBuses(filtered);
  };

  const handleBusSelect = (bus: BusType) => {
    router.push(`/select-seats?busId=${bus.id}&date=${date}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Searching for buses...</p>
        </div>
      </div>
    );
  }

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
          <div className="mt-4">
            <h1 className="text-2xl font-bold text-gray-800">
              {from} → {to}
            </h1>
            <p className="text-gray-600">
              {new Date(date).toLocaleDateString('en-IN', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h3 className="text-lg font-bold mb-4">Filters</h3>

              {/* Bus Type */}
              <div className="mb-6">
                <p className="font-semibold mb-2">Bus Type</p>
                <select
                  value={filters.busType}
                  onChange={(e) => setFilters({ ...filters, busType: e.target.value })}
                  className="input-field"
                >
                  <option value="all">All Types</option>
                  <option value="AC Sleeper">AC Sleeper</option>
                  <option value="AC Seater">AC Seater</option>
                  <option value="AC Semi-Sleeper">AC Semi-Sleeper</option>
                  <option value="Non-AC Seater">Non-AC Seater</option>
                </select>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <p className="font-semibold mb-2">Price Range</p>
                <select
                  value={filters.priceRange}
                  onChange={(e) => setFilters({ ...filters, priceRange: e.target.value })}
                  className="input-field"
                >
                  <option value="all">All Prices</option>
                  <option value="low">Under ₹500</option>
                  <option value="medium">₹500 - ₹800</option>
                  <option value="high">Above ₹800</option>
                </select>
              </div>

              {/* Departure Time */}
              <div className="mb-6">
                <p className="font-semibold mb-2">Departure Time</p>
                <select
                  value={filters.departureTime}
                  onChange={(e) => setFilters({ ...filters, departureTime: e.target.value })}
                  className="input-field"
                >
                  <option value="all">All Times</option>
                  <option value="morning">Morning (6AM - 12PM)</option>
                  <option value="afternoon">Afternoon (12PM - 6PM)</option>
                  <option value="evening">Evening (6PM - 10PM)</option>
                  <option value="night">Night (10PM - 6AM)</option>
                </select>
              </div>

              <button
                onClick={() => setFilters({ busType: 'all', priceRange: 'all', departureTime: 'all' })}
                className="text-primary text-sm hover:underline"
              >
                Clear All Filters
              </button>
            </div>
          </div>

          {/* Bus List */}
          <div className="lg:col-span-3">
            <p className="text-gray-600 mb-4">
              {filteredBuses.length} {filteredBuses.length === 1 ? 'bus' : 'buses'} found
            </p>

            {filteredBuses.length === 0 ? (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <p className="text-gray-600 text-lg">No buses found matching your criteria</p>
                <button
                  onClick={() => setFilters({ busType: 'all', priceRange: 'all', departureTime: 'all' })}
                  className="btn-primary mt-4"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBuses.map((bus) => (
                  <div key={bus.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                      {/* Bus Info */}
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">{bus.name}</h3>
                        <p className="text-gray-600 mb-3">{bus.bus_type} • {bus.operator}</p>
                        
                        {/* Amenities */}
                        <div className="flex flex-wrap gap-2 mb-3">
                          {bus.amenities.slice(0, 4).map((amenity, idx) => (
                            <span key={idx} className="text-xs bg-gray-100 px-2 py-1 rounded flex items-center gap-1">
                              {amenity === 'WiFi' && <Wifi className="w-3 h-3" />}
                              {amenity === 'Charging Port' && <Zap className="w-3 h-3" />}
                              {amenity}
                            </span>
                          ))}
                        </div>

                        {/* Rating */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 bg-green-600 text-white px-2 py-1 rounded">
                            <Star className="w-4 h-4 fill-white" />
                            <span className="text-sm font-semibold">{bus.rating}</span>
                          </div>
                          <span className="text-sm text-gray-600">{bus.reviews} reviews</span>
                        </div>
                      </div>

                      {/* Timing */}
                      <div className="flex items-center gap-4 md:gap-8">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-800">{bus.departure_time}</p>
                          <p className="text-sm text-gray-600">{from}</p>
                        </div>
                        <div className="text-center">
                          <Clock className="w-5 h-5 text-gray-400 mx-auto mb-1" />
                          <p className="text-sm text-gray-600">{bus.duration}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-800">{bus.arrival_time}</p>
                          <p className="text-sm text-gray-600">{to}</p>
                        </div>
                      </div>

                      {/* Price & CTA */}
                      <div className="flex flex-col justify-between items-end">
                        <div className="text-right">
                          <p className="text-sm text-gray-600">Starting from</p>
                          <p className="text-3xl font-bold text-primary">₹{bus.price}</p>
                        </div>
                        <button
                          onClick={() => handleBusSelect(bus)}
                          className="btn-primary mt-4 flex items-center gap-2"
                        >
                          <Users className="w-5 h-5" />
                          Select Seats
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SearchResults() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SearchResultsContent />
    </Suspense>
  );
}
