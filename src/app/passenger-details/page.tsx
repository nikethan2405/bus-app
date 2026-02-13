'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/services/api';
import { Bus } from '@/lib/supabase';
import { ArrowLeft, CreditCard, Smartphone, Wallet } from 'lucide-react';

function PassengerDetailsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const busId = searchParams.get('busId') || '';
  const date = searchParams.get('date') || '';
  const seatsParam = searchParams.get('seats') || '';
  const selectedSeats = seatsParam.split(',').map(Number);

  const [bus, setBus] = useState<Bus | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    age: '',
    paymentMethod: 'credit-card',
  });

  useEffect(() => {
    loadBus();
  }, [busId]);

  const loadBus = async () => {
    try {
      const busData = await api.getBusById(busId);
      setBus(busData);
    } catch (error) {
      console.error('Error loading bus:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!bus) return;

    setProcessing(true);
    try {
      const booking = await api.createBooking({
        busId: bus.id,
        busName: bus.name,
        routeFrom: bus.route_from,
        routeTo: bus.route_to,
        journeyDate: date,
        departureTime: bus.departure_time,
        arrivalTime: bus.arrival_time,
        selectedSeats,
        passengerName: formData.name,
        passengerEmail: formData.email,
        passengerPhone: formData.phone,
        passengerAge: parseInt(formData.age),
        totalPrice: selectedSeats.length * bus.price,
        paymentMethod: formData.paymentMethod,
      });

      router.push(`/booking-confirmation?pnr=${booking.pnr}`);
    } catch (error) {
      console.error('Booking error:', error);
      alert('Failed to complete booking. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading || !bus) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
      </div>
    );
  }

  const totalAmount = selectedSeats.length * bus.price;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-700 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Passenger Details</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-6">Enter Your Details</h2>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="input-field"
                  pattern="[0-9]{10}"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Age *
                </label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="input-field"
                  min="1"
                  max="120"
                  required
                />
              </div>
            </div>

            <div className="border-t pt-6 mb-6">
              <h3 className="text-lg font-bold mb-4">Payment Method</h3>
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:border-primary">
                  <input
                    type="radio"
                    name="payment"
                    value="credit-card"
                    checked={formData.paymentMethod === 'credit-card'}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-4 h-4"
                  />
                  <CreditCard className="w-6 h-6 text-gray-600" />
                  <span className="font-semibold">Credit/Debit Card</span>
                </label>

                <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:border-primary">
                  <input
                    type="radio"
                    name="payment"
                    value="upi"
                    checked={formData.paymentMethod === 'upi'}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-4 h-4"
                  />
                  <Smartphone className="w-6 h-6 text-gray-600" />
                  <span className="font-semibold">UPI</span>
                </label>

                <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:border-primary">
                  <input
                    type="radio"
                    name="payment"
                    value="wallet"
                    checked={formData.paymentMethod === 'wallet'}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-4 h-4"
                  />
                  <Wallet className="w-6 h-6 text-gray-600" />
                  <span className="font-semibold">Wallet</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="btn-primary w-full text-lg"
            >
              {processing ? 'Processing...' : `Pay ₹${totalAmount} & Confirm Booking`}
            </button>
          </form>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h3 className="text-lg font-bold mb-4">Journey Details</h3>

              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-600">Bus</p>
                  <p className="font-semibold">{bus.name}</p>
                </div>

                <div>
                  <p className="text-gray-600">Route</p>
                  <p className="font-semibold">{bus.route_from} → {bus.route_to}</p>
                </div>

                <div>
                  <p className="text-gray-600">Journey Date</p>
                  <p className="font-semibold">
                    {new Date(date).toLocaleDateString('en-IN', { 
                      weekday: 'short', 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>

                <div>
                  <p className="text-gray-600">Departure</p>
                  <p className="font-semibold">{bus.departure_time}</p>
                </div>

                <div>
                  <p className="text-gray-600">Seats</p>
                  <p className="font-semibold">{selectedSeats.join(', ')}</p>
                </div>

                <div className="border-t pt-3">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Price ({selectedSeats.length} seat{selectedSeats.length > 1 ? 's' : ''})</span>
                    <span>₹{totalAmount}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary">₹{totalAmount}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PassengerDetails() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PassengerDetailsContent />
    </Suspense>
  );
}
