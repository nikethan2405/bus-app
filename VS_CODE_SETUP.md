# 🎯 VS Code Import & Setup Instructions

## 📥 Import to VS Code

### Method 1: Direct Open
1. Extract the `bus-booking-app` folder
2. Open VS Code
3. File → Open Folder → Select `bus-booking-app`

### Method 2: From Terminal
```bash
cd path/to/bus-booking-app
code .
```

---

## ⚡ Complete Setup Process

### 1. Open Terminal in VS Code
Press `` Ctrl+` `` (backtick) or View → Terminal

### 2. Install Node Modules
```bash
npm install
```

This installs:
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Supabase client
- jsPDF
- date-fns
- lucide-react

**Wait 1-2 minutes for installation.**

### 3. Set Up Supabase Backend

#### A. Create Supabase Account
1. Visit [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with GitHub/Google/Email

#### B. Create New Project
1. Click "New Project"
2. Fill in:
   - **Name:** `bus-booking` (or any name)
   - **Database Password:** Create a strong password (save it!)
   - **Region:** Choose closest to your location
3. Click "Create new project"
4. **Wait 2-3 minutes** for project to initialize

#### C. Get API Credentials
1. In project dashboard, go to **Settings** → **API**
2. You'll see two important values:

**Project URL:**
```
https://xxxxxxxxxxxxx.supabase.co
```

**anon public key:**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh...
```

**Copy both of these!**

### 4. Configure Environment Variables

#### Create `.env.local` file
In VS Code, right-click on root folder → New File → Name it `.env.local`

#### Add your credentials:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Replace with YOUR actual values from Supabase!**

**Important:**
- No quotes around values
- No spaces around `=`
- File must be named exactly `.env.local`
- Must be in project root (same level as `package.json`)

### 5. Set Up Database Schema

#### A. Open Supabase SQL Editor
1. In Supabase dashboard, click **SQL Editor** (left sidebar)
2. Click "New Query" button

#### B. Run Database Schema
1. In VS Code, open `supabase-schema.sql` file
2. Select ALL content (Ctrl+A)
3. Copy (Ctrl+C)
4. Go to Supabase SQL Editor
5. Paste (Ctrl+V)
6. Click **Run** button (or press Ctrl+Enter)
7. Wait for "Success. No rows returned" message

**This creates:**
- ✅ `buses` table with 12 sample buses
- ✅ `bookings` table
- ✅ `seat_availability` table
- ✅ Triggers for automatic updates
- ✅ Indexes for performance

#### C. Verify Setup
Run this query in SQL Editor:
```sql
SELECT COUNT(*) FROM buses;
```

Should return: `12` (12 buses loaded)

### 6. Start Development Server

In VS Code terminal:
```bash
npm run dev
```

**You should see:**
```
 ▲ Next.js 14.1.0
  - Local:        http://localhost:3000
  - Ready in 2.3s
```

### 7. Open in Browser

Visit: [http://localhost:3000](http://localhost:3000)

🎉 **Your bus booking app is now running!**

---

## 🧪 Test the Application

### Test User Flow
1. **Search:** Mumbai → Pune → Tomorrow
2. **Browse:** See 5 buses with filters
3. **Select Seats:** Click any bus → Choose seats
4. **Book:** Enter passenger details → Complete booking
5. **Ticket:** Download PDF ticket
6. **Cancel:** Manage Booking → Enter PNR → Cancel

### Test Admin Flow
1. Click "Admin" in header
2. View overview statistics
3. Switch to "Bookings" tab
4. Switch to "Seat Occupancy" tab
5. Change date to see different data

---

## 🎨 VS Code Recommended Extensions

For best development experience, install:

1. **ES7+ React/Redux/React-Native snippets**
   - ID: `dsznajder.es7-react-js-snippets`

2. **Tailwind CSS IntelliSense**
   - ID: `bradlc.vscode-tailwindcss`

3. **Prettier - Code formatter**
   - ID: `esbenp.prettier-vscode`

4. **Auto Rename Tag**
   - ID: `formulahendry.auto-rename-tag`

**Install via:**
- Extensions icon (left sidebar)
- Search by name
- Click "Install"

---

## 📂 VS Code Workspace Tips

### Useful Shortcuts
- **Open Terminal:** `` Ctrl+` ``
- **File Search:** `Ctrl+P`
- **Command Palette:** `Ctrl+Shift+P`
- **Split Editor:** `Ctrl+\`
- **Toggle Sidebar:** `Ctrl+B`

### Recommended File Structure View
```
bus-booking-app/
├── 📄 README.md          ← Full documentation
├── 📄 QUICKSTART.md      ← 5-minute guide
├── 📄 package.json       ← Dependencies
├── 📄 .env.local         ← YOUR CREDENTIALS (create this!)
├── 📄 supabase-schema.sql ← Database setup
└── 📁 src/
    ├── 📁 app/           ← Pages
    │   ├── page.tsx      ← Home
    │   ├── search/       ← Search results
    │   ├── select-seats/ ← Seat selection
    │   ├── passenger-details/ ← Booking form
    │   ├── booking-confirmation/ ← Success page
    │   ├── manage-booking/ ← Cancel/manage
    │   └── admin/        ← Dashboard
    ├── 📁 lib/
    │   └── supabase.ts   ← Database client
    └── 📁 services/
        └── api.ts        ← API functions
```

---

## 🔧 Troubleshooting in VS Code

### "Cannot find module" errors
```bash
rm -rf node_modules package-lock.json
npm install
```

### TypeScript errors
```bash
# Restart TypeScript server
Ctrl+Shift+P → "TypeScript: Restart TS Server"
```

### Environment variables not working
1. Check `.env.local` is in root (not in `src/`)
2. Restart dev server: `Ctrl+C` then `npm run dev`
3. Verify no typos in variable names

### Port 3000 already in use
```bash
# Kill process on port 3000
npx kill-port 3000

# Or use different port
npm run dev -- -p 3001
```

### Supabase connection errors
1. Verify credentials in `.env.local`
2. Check Supabase project is active (not paused)
3. Test connection in Supabase dashboard
4. Clear browser cache

---

## 📊 Development Workflow

### Making Changes

1. **Edit Code** → Auto-saves
2. **Hot Reload** → Browser updates automatically
3. **Check Terminal** → Watch for errors
4. **Test Feature** → Verify in browser

### Adding New Features

1. Create new component/page in `src/app/`
2. Import and use in parent component
3. Test in browser
4. Commit to git (optional)

### Database Changes

1. Write SQL in Supabase SQL Editor
2. Test query
3. Update TypeScript types in `src/lib/supabase.ts`
4. Update API functions in `src/services/api.ts`

---

## 🚀 Ready to Deploy?

### Deploy to Vercel (5 minutes)

1. Push code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin your-repo-url
   git push -u origin main
   ```

2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. **Add Environment Variables:**
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Click "Deploy"

Your app will be live at: `https://your-app.vercel.app`

---

## 📚 Learn More

- **Next.js Docs:** [nextjs.org/docs](https://nextjs.org/docs)
- **Supabase Docs:** [supabase.com/docs](https://supabase.com/docs)
- **Tailwind Docs:** [tailwindcss.com/docs](https://tailwindcss.com/docs)
- **TypeScript Docs:** [typescriptlang.org/docs](https://www.typescriptlang.org/docs/)

---

## ✅ Final Checklist

Before you start coding:

- [ ] VS Code opened with project
- [ ] `npm install` completed
- [ ] Supabase project created
- [ ] `.env.local` file created with credentials
- [ ] Database schema executed in Supabase
- [ ] `npm run dev` running
- [ ] Browser showing app at localhost:3000
- [ ] Test booking completed successfully

**All checked?** You're ready to customize and build! 🎉

---

## 💡 Quick Tips

1. **Save often** - VS Code auto-saves but use `Ctrl+S` for peace of mind
2. **Check terminal** - Errors show up here first
3. **Use DevTools** - `F12` in browser for debugging
4. **Test thoroughly** - Try all features before deploying
5. **Read README.md** - Full documentation with examples

---

**Need Help?**
- Check `README.md` for detailed info
- Check `QUICKSTART.md` for fast setup
- Review `supabase-schema.sql` for database structure

**Happy Coding! 🚀**
