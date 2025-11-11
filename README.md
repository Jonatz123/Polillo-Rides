# Polillo Rides - React Native App

Polillo Rides is a motorcycle booking application built with **React Native**, **Expo**, **TypeScript**, and **Supabase**.

## Features

- 🎯 Landing screen with authentication forms
- 📊 Admin dashboard with real-time ride metrics
- 🏍️ Rider and passenger management
- 📱 Mobile-first UI with React Native
- 🔗 Supabase backend integration

## Tech Stack

- **Frontend:** React Native 0.81.5, Expo 54.0.23, TypeScript
- **Backend:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth (coming soon)
- **State Management:** React Hooks (useState, useEffect, useMemo)

## Project Structure

```
PolliloRidesFinal/
├── index.ts                    # Expo entry point
├── App.tsx                     # Main app navigator (Landing/Dashboard routing)
├── app.json                    # Expo configuration
├── package.json                # Dependencies
├── tsconfig.json               # TypeScript config
├── .env                        # Supabase credentials (not in git)
├── .gitignore                  # Git ignore rules
├── assets/                     # Images, icons, splash screen
├── components/
│   ├── landing.tsx             # Landing screen + auth forms
│   └── Dashboard.tsx           # Admin dashboard with metrics
├── lib/
│   └── supabase.ts             # Supabase client + types
└── services/
    ├── bookingsService.ts      # Bookings CRUD
    ├── ridersService.ts        # Riders CRUD
    └── passengersService.ts    # Passengers CRUD
```

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/polillo-rides.git
cd polillo-rides
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-supabase-url.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Get these from your Supabase project settings.

### 4. Create Supabase Tables

In your Supabase console, create these tables:

#### `bookings` table
```sql
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT NOW(),
  status VARCHAR(50),
  fare DECIMAL(10, 2),
  rider_id UUID,
  passenger_id UUID,
  pickup_location TEXT,
  dropoff_location TEXT
);
```

#### `riders` table
```sql
CREATE TABLE riders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(20),
  avatar_url TEXT,
  status VARCHAR(50),
  rating DECIMAL(3, 2),
  vehicle_info TEXT
);
```

#### `passengers` table
```sql
CREATE TABLE passengers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(20),
  avatar_url TEXT
);
```

### 5. Start the App

```bash
npm start
```

This opens Expo DevTools. Scan the QR code with Expo Go (iOS/Android) to preview on your phone.

### 6. Type Check

```bash
npx tsc --noEmit
```

## Development Workflow

1. **Create a new branch** for features:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes** to components/services

3. **Test locally:**
   ```bash
   npm start
   ```

4. **Commit with clear messages:**
   ```bash
   git add .
   git commit -m "feat: add rider profile screen"
   ```

5. **Push to GitHub:**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create a Pull Request** on GitHub to merge into `main`

## Current Status

- ✅ Landing screen (welcome + auth forms)
- ✅ Dashboard UI (stat cards, active rides, recent bookings)
- ✅ Supabase client setup
- ✅ Services layer (CRUD operations)
- ⚠️ Authentication (forms built, Supabase Auth integration pending)
- ⏳ Additional screens (rider profile, booking details)

## Next Steps

1. Wire Supabase Auth to signup/login forms
2. Create rider profile detail page
3. Create booking details page
4. Add real-time listeners for live updates
5. Implement push notifications

## Troubleshooting

### Port 8081 already in use?
```powershell
Get-NetTCPConnection -LocalPort 8081 | Stop-Process -Force
```

### Clear cache and restart?
```bash
npm start -- --clear
```

### TypeScript errors?
```bash
npx tsc --noEmit
```

## Contributing

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Author

**Your Name** - [GitHub Profile](https://github.com/YOUR_USERNAME)

---

**Questions?** Open an issue on GitHub or contact me directly.
