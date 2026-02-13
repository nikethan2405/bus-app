'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/services/api';
import { Booking } from '@/lib/supabase';
import { CheckCircle, Download, Home } from 'lucide-react';
import jsPDF from 'jspdf';

function BookingConfirmationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pnr = searchParams.get('pnr') || '';

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBooking();
  }, [pnr]);

  const loadBooking = async () => {
    try {
      const data = await api.getBookingByPNR(pnr);
      setBooking(data);
    } catch (error) {
      console.error('Error loading booking:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadTicket = () => {
    if (!booking) return;

    const doc = new jsPDF();

    // Header
    doc.setFillColor(216, 78, 85);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('BusBooking', 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.text('E-Ticket', 105, 30, { align: 'center' });

    // Reset color
    doc.setTextColor(0, 0, 0);

    // PNR
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(`PNR: ${booking.pnr}`, 20, 55);

    // Booking Status
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(34, 197, 94);
    doc.text('✓ CONFIRMED', 160, 55);
    doc.setTextColor(0, 0, 0);

    // Journey Details
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Journey Details', 20, 70);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const details = [
      ['Bus Name:', booking.bus_name],
      ['Route:', `${booking.route_from} → ${booking.route_to}`],
      ['Journey Date:', new Date(booking.journey_date).toLocaleDateString()],
      ['Departure:', booking.departure_time],
      ['Arrival:', booking.arrival_time],
      ['Seat(s):', booking.selected_seats.join(', ')],
    ];

    let y = 80;
    details.forEach(([label, value]) => {
      doc.setFont('helvetica', 'bold');
      doc.text(label, 20, y);
      doc.setFont('helvetica', 'normal');
      doc.text(value, 70, y);
      y += 8;
    });

    // Passenger Details
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Passenger Details', 20, y + 10);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    y += 20;

    const passenger = [
      ['Name:', booking.passenger_name],
      ['Email:', booking.passenger_email],
      ['Phone:', booking.passenger_phone],
      ['Age:', booking.passenger_age.toString()],
    ];

    passenger.forEach(([label, value]) => {
      doc.setFont('helvetica', 'bold');
      doc.text(label, 20, y);
      doc.setFont('helvetica', 'normal');
      doc.text(value, 70, y);
      y += 8;
    });

    // Payment
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Payment Details', 20, y + 10);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    y += 20;

    doc.setFont('helvetica', 'bold');
    doc.text('Total Amount:', 20, y);
    doc.setFontSize(14);
    doc.text(`₹${booking.total_price}`, 70, y);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`(${booking.payment_method})`, 100, y);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('Thank you for booking with BusBooking!', 105, 280, { align: 'center' });
    doc.text('For support, contact: support@busbooking.com', 105, 285, { align: 'center' });

    // Save
    doc.save(`ticket-${booking.pnr}.pdf`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">Booking not found</p>
          <button onClick={() => router.push('/')} className="btn-primary">
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Success Message */}
        <div className="text-center mb-8">
          <CheckCircle className="w-20 h-20 text-green-600 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Booking Confirmed!</h1>
          <p className="text-lg text-gray-600">Your ticket has been booked successfully</p>
        </div>

        {/* Ticket Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
          {/* PNR */}
          <div className="text-center mb-8 pb-6 border-b-2 border-dashed">
            <p className="text-sm text-gray-600 mb-2">PNR Number</p>
            <p className="text-3xl font-bold text-primary">{booking.pnr}</p>
          </div>

          {/* Journey Details */}
          <div className="mb-8">
            <h3 className="text-xl font-bold mb-4">Journey Details</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Bus Name</p>
                <p className="font-semibold">{booking.bus_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Route</p>
                <p className="font-semibold">{booking.route_from} → {booking.route_to}</p>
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
                <p className="font-semibold text-primary text-xl">₹{booking.total_price}</p>
              </div>
            </div>
          </div>

          {/* Passenger Details */}
          <div className="mb-8 pt-6 border-t">
            <h3 className="text-xl font-bold mb-4">Passenger Details</h3>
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

          {/* Important Note */}
          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-6">
            <p className="text-sm text-gray-700">
              <strong>Important:</strong> Please carry a valid ID proof while traveling. 
              Show this ticket at the time of boarding.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button onClick={downloadTicket} className="btn-primary flex items-center justify-center gap-2">
              <Download className="w-5 h-5" />
              Download Ticket (PDF)
            </button>
            <button onClick={() => router.push('/')} className="btn-secondary flex items-center justify-center gap-2">
              <Home className="w-5 h-5" />
              Back to Home
            </button>
          </div>
        </div>

        {/* Email Confirmation */}
        <div className="text-center text-sm text-gray-600">
          <p>A confirmation email has been sent to <strong>{booking.passenger_email}</strong></p>
          <p className="mt-2">You can also manage your booking using PNR: <strong>{booking.pnr}</strong></p>
        </div>
      </div>
    </div>
  );
}

export default function BookingConfirmation() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BookingConfirmationContent />
    </Suspense>
  );
}
