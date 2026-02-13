-- Bus Booking Application Database Schema
-- Run this in your Supabase SQL Editor

-- 1. Create buses table
CREATE TABLE IF NOT EXISTS buses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  route_from TEXT NOT NULL,
  route_to TEXT NOT NULL,
  departure_time TEXT NOT NULL,
  arrival_time TEXT NOT NULL,
  duration TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  bus_type TEXT NOT NULL,
  total_seats INTEGER NOT NULL DEFAULT 40,
  amenities TEXT[] DEFAULT ARRAY[]::TEXT[],
  rating DECIMAL(3,2) DEFAULT 4.5,
  reviews INTEGER DEFAULT 0,
  operator TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  pnr TEXT UNIQUE NOT NULL,
  bus_id TEXT NOT NULL REFERENCES buses(id),
  bus_name TEXT NOT NULL,
  route_from TEXT NOT NULL,
  route_to TEXT NOT NULL,
  journey_date DATE NOT NULL,
  departure_time TEXT NOT NULL,
  arrival_time TEXT NOT NULL,
  selected_seats INTEGER[] NOT NULL,
  passenger_name TEXT NOT NULL,
  passenger_email TEXT NOT NULL,
  passenger_phone TEXT NOT NULL,
  passenger_age INTEGER NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  payment_method TEXT NOT NULL,
  status TEXT DEFAULT 'confirmed',
  booking_date TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 3. Create seat_availability table for real-time tracking
CREATE TABLE IF NOT EXISTS seat_availability (
  id SERIAL PRIMARY KEY,
  bus_id TEXT NOT NULL REFERENCES buses(id),
  journey_date DATE NOT NULL,
  booked_seats INTEGER[] DEFAULT ARRAY[]::INTEGER[],
  available_seats INTEGER NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(bus_id, journey_date)
);

-- 4. Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_bookings_journey_date ON bookings(journey_date);
CREATE INDEX IF NOT EXISTS idx_bookings_bus_id ON bookings(bus_id);
CREATE INDEX IF NOT EXISTS idx_bookings_pnr ON bookings(pnr);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_buses_route ON buses(route_from, route_to);
CREATE INDEX IF NOT EXISTS idx_seat_availability_bus_date ON seat_availability(bus_id, journey_date);

-- 5. Insert sample bus data
INSERT INTO buses (id, name, route_from, route_to, departure_time, arrival_time, duration, price, bus_type, total_seats, amenities, rating, reviews, operator) VALUES
('BUS001', 'Volvo A/C Sleeper', 'Mumbai', 'Pune', '23:00', '06:00', '7h 0m', 800.00, 'AC Sleeper', 40, ARRAY['WiFi', 'Charging Port', 'Water Bottle', 'Blanket'], 4.5, 1250, 'RedBus Express'),
('BUS002', 'Mercedes Multi-Axle', 'Mumbai', 'Pune', '22:30', '05:30', '7h 0m', 950.00, 'AC Sleeper', 40, ARRAY['WiFi', 'Charging Port', 'Water Bottle', 'Blanket', 'Reading Light'], 4.7, 890, 'Premium Travels'),
('BUS003', 'Scania AC Seater', 'Mumbai', 'Pune', '06:00', '09:30', '3h 30m', 450.00, 'AC Seater', 40, ARRAY['WiFi', 'Charging Port'], 4.3, 650, 'Morning Express'),
('BUS004', 'Volvo Semi-Sleeper', 'Mumbai', 'Pune', '14:00', '17:30', '3h 30m', 550.00, 'AC Semi-Sleeper', 40, ARRAY['WiFi', 'Charging Port', 'Snacks'], 4.4, 780, 'Afternoon Rides'),
('BUS005', 'Non-AC Seater', 'Mumbai', 'Pune', '08:00', '12:00', '4h 0m', 300.00, 'Non-AC Seater', 40, ARRAY['Water Bottle'], 4.0, 420, 'Budget Travels'),

('BUS006', 'Volvo A/C Sleeper', 'Delhi', 'Jaipur', '22:00', '05:00', '7h 0m', 750.00, 'AC Sleeper', 40, ARRAY['WiFi', 'Charging Port', 'Water Bottle', 'Blanket'], 4.6, 1100, 'Royal Express'),
('BUS007', 'Mercedes Luxury', 'Delhi', 'Jaipur', '23:30', '06:00', '6h 30m', 900.00, 'AC Sleeper', 40, ARRAY['WiFi', 'Charging Port', 'Water Bottle', 'Blanket', 'Entertainment'], 4.8, 950, 'Luxury Travels'),
('BUS008', 'AC Seater Express', 'Delhi', 'Jaipur', '06:00', '11:00', '5h 0m', 400.00, 'AC Seater', 40, ARRAY['WiFi', 'Charging Port'], 4.2, 580, 'Morning Delhi'),

('BUS009', 'Volvo Multi-Axle', 'Bangalore', 'Hyderabad', '21:00', '06:30', '9h 30m', 1100.00, 'AC Sleeper', 40, ARRAY['WiFi', 'Charging Port', 'Water Bottle', 'Blanket', 'Pillow'], 4.7, 1400, 'South Express'),
('BUS010', 'Scania Sleeper', 'Bangalore', 'Hyderabad', '22:30', '07:00', '8h 30m', 950.00, 'AC Sleeper', 40, ARRAY['WiFi', 'Charging Port', 'Water Bottle', 'Blanket'], 4.5, 890, 'Night Riders'),

('BUS011', 'AC Seater', 'Chennai', 'Bangalore', '07:00', '13:30', '6h 30m', 600.00, 'AC Seater', 40, ARRAY['WiFi', 'Charging Port', 'Snacks'], 4.4, 720, 'Tamil Express'),
('BUS012', 'Volvo Sleeper', 'Chennai', 'Bangalore', '22:00', '06:00', '8h 0m', 850.00, 'AC Sleeper', 40, ARRAY['WiFi', 'Charging Port', 'Water Bottle', 'Blanket'], 4.6, 980, 'Southern Comfort');

-- 6. Function to automatically update seat availability
CREATE OR REPLACE FUNCTION update_seat_availability()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.status = 'confirmed' THEN
    -- Add booked seats
    INSERT INTO seat_availability (bus_id, journey_date, booked_seats, available_seats)
    VALUES (
      NEW.bus_id, 
      NEW.journey_date, 
      NEW.selected_seats,
      (SELECT total_seats FROM buses WHERE id = NEW.bus_id) - array_length(NEW.selected_seats, 1)
    )
    ON CONFLICT (bus_id, journey_date) 
    DO UPDATE SET 
      booked_seats = seat_availability.booked_seats || NEW.selected_seats,
      available_seats = seat_availability.available_seats - array_length(NEW.selected_seats, 1),
      updated_at = NOW();
      
  ELSIF TG_OP = 'UPDATE' AND OLD.status = 'confirmed' AND NEW.status = 'cancelled' THEN
    -- Remove cancelled seats
    UPDATE seat_availability
    SET 
      booked_seats = array(SELECT unnest(booked_seats) EXCEPT SELECT unnest(NEW.selected_seats)),
      available_seats = available_seats + array_length(NEW.selected_seats, 1),
      updated_at = NOW()
    WHERE bus_id = NEW.bus_id AND journey_date = NEW.journey_date;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 7. Create trigger for automatic seat tracking
DROP TRIGGER IF EXISTS trg_update_seat_availability ON bookings;
CREATE TRIGGER trg_update_seat_availability
AFTER INSERT OR UPDATE ON bookings
FOR EACH ROW
EXECUTE FUNCTION update_seat_availability();

-- 8. Enable Row Level Security (Optional - for production)
-- ALTER TABLE buses ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE seat_availability ENABLE ROW LEVEL SECURITY;

-- Create policies (uncomment for production with auth)
-- CREATE POLICY "Public buses are viewable by everyone" ON buses FOR SELECT USING (true);
-- CREATE POLICY "Users can view their own bookings" ON bookings FOR SELECT USING (true);
-- CREATE POLICY "Users can insert bookings" ON bookings FOR INSERT WITH CHECK (true);
-- CREATE POLICY "Seat availability is viewable by everyone" ON seat_availability FOR SELECT USING (true);

-- 9. Verification queries
SELECT 'Buses table created' as status, COUNT(*) as count FROM buses;
SELECT 'Bookings table created' as status, COUNT(*) as count FROM bookings;
SELECT 'Seat availability table created' as status, COUNT(*) as count FROM seat_availability;
