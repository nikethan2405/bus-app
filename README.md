# 🚌 Bus Booking Application

A full-stack bus booking application built with **Next.js 14**, **TypeScript**, **Tailwind CSS**, and **Supabase** (PostgreSQL). Features real-time seat availability, booking management, admin dashboard, and PDF ticket generation.

## ✨ Features

### User Features
- 🔍 **Search Buses** - Search by route and date
- 🎯 **Advanced Filters** - Filter by bus type, price range, and departure time
- 💺 **Real-time Seat Selection** - Live seat availability with visual layout
- 👤 **Passenger Details** - Easy booking with multiple payment options
- 📧 **Instant Confirmation** - Email/SMS confirmation with PNR
- 📄 **PDF Tickets** - Download tickets as PDF
- ❌ **Easy Cancellation** - Cancel bookings with refund policy
- 🔎 **Manage Booking** - View and manage bookings using PNR

### Admin Features
- 📊 **Dashboard** - Real-time statistics and analytics
- 📈 **Revenue Tracking** - Total bookings and revenue metrics
- 👥 **Passenger Management** - View all passenger details
- 🚌 **Seat Occupancy** - Track bus-wise seat occupancy by date
- 📅 **Date-wise Reports** - Filter bookings by journey date

### Technical Features
- ⚡ **Real-time Updates** - Supabase PostgreSQL for instant data sync
- 🔒 **Concurrent Booking Prevention** - Database-level seat locking
- 📱 **Responsive Design** - Works on mobile, tablet, and desktop
- 🎨 **Modern UI** - Beautiful interface with Tailwind CSS
- 🔧 **Type Safety** - Full TypeScript support

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- A Supabase account (free tier works)
- VS Code (recommended)

### 1. Clone or Download

```bash
# Extract the zip file and navigate to the directory
cd bus-booking-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

#### Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - Name: `bus-booking`
   - Database Password: (save this!)
   - Region: Choose closest to you
5. Click "Create new project" (takes ~2 minutes)

#### Get Your Credentials
1. Go to **Settings** → **API**
2. Copy the following:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **Anon/Public Key** (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI...`)

### 4. Configure Environment Variables

Create a `.env.local` file in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

Replace with your actual Supabase credentials.

### 5. Set Up Database

1. Open your Supabase project dashboard
2. Go to **SQL Editor** (left sidebar)
3. Click "New Query"
4. Copy the entire contents of `supabase-schema.sql` file
5. Paste into the SQL editor
6. Click "Run" or press `Ctrl/Cmd + Enter`
7. Wait for "Success" message

This will create:
- `buses` table with 12 sample buses
- `bookings` table for storing bookings
- `seat_availability` table for real-time tracking
- Triggers for automatic seat management
- Indexes for performance

### 6. Run the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
bus-booking-app/
├── src/
│   ├── app/                      # Next.js App Router pages
│   │   ├── page.tsx             # Home page (search)
│   │   ├── search/              # Search results
│   │   ├── select-seats/        # Seat selection
│   │   ├── passenger-details/   # Booking form
│   │   ├── booking-confirmation/# Confirmation page
│   │   ├── manage-booking/      # Cancel/manage bookings
│   │   ├── admin/               # Admin dashboard
│   │   └── globals.css          # Global styles
│   ├── lib/
│   │   └── supabase.ts          # Supabase client & types
│   └── services/
│       └── api.ts               # API service layer
├── supabase-schema.sql          # Database schema
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── .env.local                   # Your environment variables
```

## 🎯 Usage Guide

### For Users

1. **Search Buses**
   - Go to home page
   - Enter source, destination, and date
   - Click "Search Buses"

2. **Book Tickets**
   - Browse available buses
   - Apply filters if needed
   - Click "Select Seats"
   - Choose your seats (max 6)
   - Enter passenger details
   - Choose payment method
   - Confirm booking

3. **Download Ticket**
   - After booking, click "Download Ticket (PDF)"
   - PDF will be saved to your downloads

4. **Manage Booking**
   - Click "Manage Booking" in header
   - Enter your PNR
   - View details or cancel booking

### For Admins

1. **Access Dashboard**
   - Click "Admin" in header
   - View overview statistics

2. **View Bookings**
   - Click "Bookings" tab
   - Select date to filter
   - View all booking details

3. **Check Occupancy**
   - Click "Seat Occupancy" tab
   - Select date
   - View bus-wise occupancy rates

## 🔧 How It Works

### Booking Flow

```
1. User searches for buses
   ↓
2. API queries Supabase for matching buses
   ↓
3. User selects bus → Checks seat_availability table
   ↓
4. User selects seats → Validates availability
   ↓
5. User enters details → Creates booking
   ↓
6. Trigger updates seat_availability automatically
   ↓
7. User gets confirmation with PNR
```

### Database Triggers

The application uses PostgreSQL triggers to automatically:
- Update `seat_availability` when a booking is created
- Free seats when a booking is cancelled
- Prevent double-booking through unique constraints

### Real-time Seat Tracking

```sql
-- Every booking automatically updates availability
INSERT INTO bookings → TRIGGER → UPDATE seat_availability

-- Cancelled bookings free up seats
UPDATE bookings SET status='cancelled' → TRIGGER → REMOVE from booked_seats
```

## 🎨 Customization

### Add More Buses

```sql
INSERT INTO buses (id, name, route_from, route_to, departure_time, arrival_time, duration, price, bus_type, total_seats, amenities, rating, reviews, operator)
VALUES ('BUS013', 'Your Bus Name', 'City A', 'City B', '09:00', '15:00', '6h 0m', 700.00, 'AC Sleeper', 40, ARRAY['WiFi', 'Charging Port'], 4.5, 500, 'Your Operator');
```

### Change Colors

Edit `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: '#your-color',    // Default: #d84e55 (red)
      secondary: '#your-color',  // Default: #3b82f6 (blue)
    },
  },
}
```

### Modify Seat Layout

Edit `src/app/select-seats/page.tsx`:

```typescript
// Change seats per row (default: 4)
const seatsPerRow = 4;

// Change max seats per booking (default: 6)
if (selectedSeats.length < 6) { ... }
```

## 🐛 Troubleshooting

### "Missing Supabase environment variables"
- Check `.env.local` file exists in project root
- Verify variable names are exactly:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Restart dev server after adding env vars

### "No buses found"
- Run the SQL schema file in Supabase SQL Editor
- Check if buses table has data:
  ```sql
  SELECT * FROM buses;
  ```

### "Failed to load seat information"
- Check Supabase project is active
- Verify API credentials are correct
- Check browser console for errors

### Seats not updating after booking
- Verify triggers are created:
  ```sql
  SELECT * FROM pg_trigger WHERE tgname = 'trg_update_seat_availability';
  ```
- Re-run the trigger section from schema file

## 📊 Database Queries

### View all bookings
```sql
SELECT * FROM bookings ORDER BY booking_date DESC;
```

### Check seat availability for a date
```sql
SELECT b.name, sa.booked_seats, sa.available_seats
FROM buses b
LEFT JOIN seat_availability sa ON b.id = sa.bus_id
WHERE sa.journey_date = '2024-02-15';
```

### Revenue by date
```sql
SELECT journey_date, SUM(total_price) as revenue
FROM bookings
WHERE status = 'confirmed'
GROUP BY journey_date
ORDER BY journey_date DESC;
```

## 🚢 Deployment

### Deploy to Vercel (Recommended)

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your repository
5. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Click "Deploy"

Your app will be live at `https://your-app.vercel.app`

## 📝 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | `https://abc123.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | `eyJhbGciOiJIUzI1Ni...` |

## 🔒 Security Notes

- The `NEXT_PUBLIC_` prefix makes these vars accessible in browser
- Supabase anon key is safe to expose (Row Level Security protects data)
- For production, enable RLS policies in the schema file
- Never commit `.env.local` to git (already in `.gitignore`)

## 📚 Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** Supabase (PostgreSQL)
- **PDF Generation:** jsPDF
- **Date Handling:** date-fns
- **Icons:** Lucide React

## 🤝 Support

Need help? Check:
- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

---

**Built with ❤️ using Next.js and Supabase**
# bus-app
