# 🚀 Quick Start Guide - Get Running in 5 Minutes!

## Step 1: Install Dependencies (1 minute)

Open terminal in the project folder and run:

```bash
npm install
```

## Step 2: Set Up Supabase (2 minutes)

### Create Account & Project
1. Go to [supabase.com](https://supabase.com) → Sign up (free)
2. Click "New Project"
3. Enter:
   - Name: `bus-booking`
   - Password: (your choice, save it!)
   - Region: (choose closest)
4. Click "Create" → Wait 2 minutes

### Get Credentials
1. Click **Settings** (left sidebar)
2. Click **API**
3. Copy two things:
   - **URL** (starts with `https://`)
   - **anon public** key (long string starting with `eyJ...`)

## Step 3: Configure App (30 seconds)

Create file `.env.local` in project root:

```
NEXT_PUBLIC_SUPABASE_URL=paste_your_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=paste_your_key_here
```

**Example:**
```
NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Step 4: Set Up Database (1 minute)

1. In Supabase dashboard, click **SQL Editor** (left sidebar)
2. Click "New Query"
3. Open `supabase-schema.sql` file from project
4. Copy ALL content → Paste in SQL Editor
5. Click "Run" (or press Ctrl+Enter)
6. Wait for "Success. No rows returned" message

✅ Database ready with 12 sample buses!

## Step 5: Run the App (30 seconds)

```bash
npm run dev
```

Open browser: [http://localhost:3000](http://localhost:3000)

🎉 **Done!** Your bus booking app is running!

---

## 🧪 Test It Out

### Book a Ticket
1. Enter: `Mumbai` → `Pune` → Tomorrow's date
2. Click "Search Buses"
3. Click "Select Seats" on any bus
4. Choose seats → "Proceed to Book"
5. Fill passenger details → Book
6. Download your PDF ticket!

### View Admin Dashboard
1. Click "Admin" in top right
2. See bookings, revenue, occupancy
3. Try different dates

### Cancel a Booking
1. Click "Manage Booking"
2. Enter your PNR (from confirmation page)
3. Click "Cancel Booking"

---

## ❗ Troubleshooting

**App won't start?**
- Check `.env.local` is in project root (not in src/)
- Make sure both variables start with `NEXT_PUBLIC_`
- Restart dev server after creating env file

**No buses showing?**
- Run the SQL schema in Supabase SQL Editor
- Check this query works:
  ```sql
  SELECT * FROM buses;
  ```

**"Missing environment variables"?**
- Check `.env.local` file exists
- Variable names must be EXACTLY:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- No spaces around `=`

---

## 📦 What You Just Built

- ✅ Full bus booking system
- ✅ Real-time seat availability
- ✅ Payment integration (demo)
- ✅ PDF ticket generation
- ✅ Cancellation system
- ✅ Admin dashboard
- ✅ Database with 12 buses
- ✅ Responsive design

## 🎯 Next Steps

1. **Customize buses**: Edit SQL or add via Supabase table editor
2. **Change colors**: Edit `tailwind.config.js`
3. **Add routes**: Insert more buses in `buses` table
4. **Deploy**: Push to GitHub → Deploy on Vercel

## 💡 Common Tasks

### Add a New Bus
```sql
INSERT INTO buses (id, name, route_from, route_to, departure_time, arrival_time, duration, price, bus_type, total_seats, amenities, rating, reviews, operator)
VALUES ('BUS013', 'Super Deluxe', 'Your City', 'Another City', '10:00', '16:00', '6h', 800, 'AC Sleeper', 40, ARRAY['WiFi'], 4.5, 100, 'Your Company');
```

### View All Bookings
1. Supabase → Table Editor → `bookings` table
2. Or use SQL:
   ```sql
   SELECT * FROM bookings ORDER BY booking_date DESC;
   ```

### Reset Database
Re-run the entire `supabase-schema.sql` file in SQL Editor.

---

**Need help?** Check the full `README.md` for detailed docs!

**Happy Booking! 🚌**
