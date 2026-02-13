'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/services/api';
import { Bus } from '@/lib/supabase';
import { ArrowLeft } from 'lucide-react';

function SelectSeatsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const busId = searchParams.get('busId') || '';
  const date = searchParams.get('date') || '';

  const [bus, setBus] = useState<Bus | null>(null);
  const [bookedSeats, setBookedSeats] = useState<number[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBusAndSeats();
  }, [busId, date]);

  const loadBusAndSeats = async () => {
    try {
      setLoading(true);
      const [busData, booked] = await Promise.all([
        api.getBusById(busId),
        api.getSeatAvailability(busId, date)
      ]);
      setBus(busData);
      setBookedSeats(booked);
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Failed to load seat information');
    } finally {
      setLoading(false);
    }
  };

  const handleSeatClick = (seatNumber: number) => {
    if (bookedSeats.includes(seatNumber)) return; // Already booked

    if (selectedSeats.includes(seatNumber)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seatNumber));
    } else {
      if (selectedSeats.length < 6) { // Max 6 seats
        setSelectedSeats([...selectedSeats, seatNumber]);
      } else {
        alert('You can select maximum 6 seats');
      }
    }
  };

  const handleProceed = () => {
    if (selectedSeats.length === 0) {
      alert('Please select at least one seat');
      return;
    }
    const seatsParam = selectedSeats.join(',');
    router.push(`/passenger-details?busId=${busId}&date=${date}&seats=${seatsParam}`);
  };

  if (loading || !bus) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
      </div>
    );
  }

  const totalSeats = bus.total_seats;
  const rows = Math.ceil(totalSeats / 4);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-700 hover:text-primary transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <h1 className="text-2xl font-bold text-gray-800">{bus.name}</h1>
          <p className="text-gray-600">{bus.route_from} → {bus.route_to}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Seat Layout */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Select Your Seats</h2>
                <div className="flex gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-green-500 rounded"></div>
                    <span>Available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-primary rounded"></div>
                    <span>Selected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-gray-300 rounded"></div>
                    <span>Booked</span>
                  </div>
                </div>
              </div>

              {/* Driver */}
              <div className="mb-8 flex justify-end">
                <div className="bg-gray-200 px-4 py-2 rounded-lg text-sm font-semibold">
                  🚗 Driver
                </div>
              </div>

              {/* Seat Grid */}
              <div className="space-y-3">
                {Array.from({ length: rows }).map((_, rowIdx) => (
                  <div key={rowIdx} className="flex justify-center gap-4">
                    {/* Left Side - 2 seats */}
                    <div className="flex gap-3">
                      {[rowIdx * 4 + 1, rowIdx * 4 + 2].map(seatNum => {
                        if (seatNum > totalSeats) return null;
                        const isBooked = bookedSeats.includes(seatNum);
                        const isSelected = selectedSeats.includes(seatNum);
                        return (
                          <button
                            key={seatNum}
                            onClick={() => handleSeatClick(seatNum)}
                            disabled={isBooked}
                            className={`w-12 h-12 rounded-lg font-semibold text-sm transition-all ${
                              isBooked
                                ? 'bg-gray-300 cursor-not-allowed'
                                : isSelected
                                ? 'bg-primary text-white scale-105'
                                : 'bg-green-500 text-white hover:bg-green-600'
                            }`}
                          >
                            {seatNum}
                          </button>
                        );
                      })}
                    </div>

                    {/* Aisle */}
                    <div className="w-8"></div>

                    {/* Right Side - 2 seats */}
                    <div className="flex gap-3">
                      {[rowIdx * 4 + 3, rowIdx * 4 + 4].map(seatNum => {
                        if (seatNum > totalSeats) return null;
                        const isBooked = bookedSeats.includes(seatNum);
                        const isSelected = selectedSeats.includes(seatNum);
                        return (
                          <button
                            key={seatNum}
                            onClick={() => handleSeatClick(seatNum)}
                            disabled={isBooked}
                            className={`w-12 h-12 rounded-lg font-semibold text-sm transition-all ${
                              isBooked
                                ? 'bg-gray-300 cursor-not-allowed'
                                : isSelected
                                ? 'bg-primary text-white scale-105'
                                : 'bg-green-500 text-white hover:bg-green-600'
                            }`}
                          >
                            {seatNum}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h3 className="text-lg font-bold mb-4">Booking Summary</h3>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Selected Seats:</span>
                  <span className="font-semibold">
                    {selectedSeats.length > 0 ? selectedSeats.sort((a, b) => a - b).join(', ') : 'None'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Price per seat:</span>
                  <span className="font-semibold">₹{bus.price}</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-lg">
                  <span className="font-bold">Total Amount:</span>
                  <span className="font-bold text-primary">₹{selectedSeats.length * bus.price}</span>
                </div>
              </div>

              <button
                onClick={handleProceed}
                disabled={selectedSeats.length === 0}
                className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                  selectedSeats.length === 0
                    ? 'bg-gray-300 cursor-not-allowed'
                    : 'bg-primary text-white hover:bg-red-600'
                }`}
              >
                Proceed to Book
              </button>

              <p className="text-xs text-gray-500 mt-4 text-center">
                You can select up to 6 seats
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SelectSeats() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SelectSeatsContent />
    </Suspense>
  );
}
