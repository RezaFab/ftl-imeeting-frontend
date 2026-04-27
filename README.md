# FTL iMeeting Frontend

## Cara Run

### 1) Install dependency
```bash
npm install
```

### 2) Setup env
Salin `.env.example` menjadi `.env`.

PowerShell:
```powershell
Copy-Item .env.example .env
```

Bash:
```bash
cp .env.example .env
```

Isi `.env`:
```env
VITE_API_BASE_URL=http://localhost:3000
VITE_API_MEETINGS_PATH=/meeting-bookings
VITE_API_UNITS_PATH=/units
VITE_API_ROOMS_PATH=/meeting-rooms
VITE_API_CONSUMPTION_TYPES_PATH=/consumption-types
```

### 3) Jalankan frontend
```bash
npm run dev
```

Frontend akan berjalan di:
- `http://localhost:5173`
