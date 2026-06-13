# 🪵 Sawmill Management System — Full Project Prompt

## Project Overview

Build a full-stack **Sawmill Wood Management System** where:
- **Users** can upload a house roof plan (image/PDF), enter dimensions (length & width), and receive smart suggestions on what wood types and quantities they need for their roof construction.
- **Admins** can manage the sawmill's available wood stock (types, quantities) via a dashboard.
- The system matches user requirements against available sawmill inventory and suggests appropriate wood types per roof component.

---

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Backend   | Node.js + Express.js              |
| Frontend  | React.js (Vite)                   |
| Database  | MongoDB (via Mongoose)            |
| File Upload | Multer (for plan images/PDFs)  |
| Auth      | JWT (Admin vs User roles)         |

---

## Wood Types Reference (Roof Components → Required Wood)

| Roof Component         | Accepted Wood Types                             |
|------------------------|-------------------------------------------------|
| Underwood (යටි බෝඩ)   | Actoniya Wood, Sapu Wood                        |
| Beams                  | Kempas Wood                                     |
| Rafters                | Kempas Wood                                     |
| Poles of Two (කනු)     | Mahogany Wood, Lunumidella Wood, Sapu Wood      |
| Wood Under the Tops    | Actoniya Wood                                   |
| Kurupa                 | Mahogany Wood, Kempas Wood                      |

---

## Calculation Logic (Based on Plan Dimensions)

When a user provides **Length (L)** and **Width (W)** of their house plan:

| Component           | Qty Formula (approximate)          | Unit    |
|---------------------|------------------------------------|---------|
| Beams               | `ceil(L / 1.2)`                    | pieces  |
| Rafters             | `ceil((L / 0.6) * 2)`              | pieces  |
| Underwood (boards)  | `ceil((L * W) / 0.15)`             | pieces  |
| Poles of Two        | `ceil(L / 1.8) * 2`                | pieces  |
| Wood Under Tops     | `ceil(W / 0.6) * 2`                | pieces  |
| Kurupa              | `ceil(L / 2.4)`                    | pieces  |

> Note: All lengths assumed in meters. Formulas are standard Sri Lankan roof carpentry estimates — adjust multipliers as needed.

---

## Backend — Node.js + Express

### Folder Structure
```
sawmill-backend/
├── config/
│   └── db.js                   # MongoDB connection
├── middleware/
│   └── auth.js                 # JWT auth middleware
│   └── upload.js               # Multer config for plan files
├── models/
│   ├── User.js                 # User model (role: user | admin)
│   ├── Wood.js                 # Wood inventory model
│   └── Order.js                # User order/request model
├── routes/
│   ├── authRoutes.js           # POST /api/auth/register, /login
│   ├── woodRoutes.js           # GET/POST/PUT/DELETE /api/wood
│   ├── planRoutes.js           # POST /api/plan/upload + calculate
│   └── orderRoutes.js          # POST /api/orders, GET /api/orders
├── controllers/
│   ├── authController.js
│   ├── woodController.js
│   ├── planController.js
│   └── orderController.js
├── utils/
│   └── woodCalculator.js       # Core calculation logic
├── uploads/                    # Uploaded plan files
├── .env
├── server.js
└── package.json
```

### Key API Endpoints

#### Auth
- `POST /api/auth/register` — Register user (role: user/admin)
- `POST /api/auth/login` — Login, returns JWT

#### Wood Inventory (Admin only)
- `GET /api/wood` — Get all wood types & quantities
- `POST /api/wood` — Add new wood type
- `PUT /api/wood/:id` — Update quantity/details
- `DELETE /api/wood/:id` — Remove wood type

#### Plan Upload & Calculation (User)
- `POST /api/plan/upload` — Upload plan image/PDF + send `length` & `width` in form-data
  - Saves file, runs `woodCalculator.js`, returns:
    - List of required components
    - Wood type options per component
    - Required quantity per component
    - Availability status from sawmill inventory

#### Orders
- `POST /api/orders` — User submits wood request (after seeing suggestions)
- `GET /api/orders` — Admin views all orders
- `GET /api/orders/my` — User views own orders

### Wood Model Schema (MongoDB)
```js
{
  name: String,          // e.g., "Kempas Wood"
  category: String,      // e.g., "Beams", "Rafters"
  availableQuantity: Number,  // in pieces
  unit: String,          // "pieces" or "meters"
  pricePerUnit: Number,  // optional
  updatedAt: Date
}
```

### Plan/Order Schema
```js
{
  userId: ObjectId,
  planFile: String,       // file path
  length: Number,         // meters
  width: Number,          // meters
  calculatedRequirements: [
    {
      component: String,
      requiredQty: Number,
      woodOptions: [String],
      availableWood: [{ name, quantity }]
    }
  ],
  status: String,         // "pending" | "confirmed" | "fulfilled"
  createdAt: Date
}
```

---

## Frontend — React.js (Vite)

### Folder Structure
```
sawmill-frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── WoodCard.jsx
│   │   ├── RequirementTable.jsx
│   │   └── PlanUploader.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── UserDashboard.jsx     # Upload plan, view suggestions
│   │   ├── AdminDashboard.jsx    # Manage wood inventory
│   │   └── OrderHistory.jsx
│   ├── context/
│   │   └── AuthContext.jsx       # JWT auth state
│   ├── services/
│   │   └── api.js                # Axios instance + API calls
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env
└── package.json
```

### Pages & Features

#### Home Page
- Landing page with sawmill branding
- CTA: "Upload Your Plan" → redirects to login if not authenticated

#### User Dashboard
1. **Plan Upload Form**
   - File input (image/PDF of house plan)
   - Length input (meters)
   - Width input (meters)
   - Submit button → calls `POST /api/plan/upload`

2. **Results Section** (after upload)
   - Table showing:
     | Component | Required Qty | Wood Options | Available at Sawmill |
     |-----------|-------------|--------------|----------------------|
     | Beams     | 12 pcs      | Kempas Wood  | ✅ 50 pcs available  |
     | Rafters   | 24 pcs      | Kempas Wood  | ✅ 50 pcs available  |
     | ...       | ...          | ...          | ...                  |
   - Availability shown as green (sufficient) / red (insufficient) / yellow (partial)
   - "Submit Request" button to place order

#### Admin Dashboard
1. **Wood Inventory Management**
   - Table of all wood types with quantity
   - Add new wood type (form)
   - Edit quantity inline
   - Delete wood type

2. **Orders Management**
   - View all user orders
   - Update order status (pending → confirmed → fulfilled)
   - Filter by status/date

---

## Design Guidelines

- **Theme**: Earthy, warm tones — deep browns, forest greens, cream whites
- **Font**: `Outfit` or `Inter` from Google Fonts
- **Style**: Clean, professional with subtle wood-texture backgrounds
- **Components**: Cards with hover animations, smooth transitions
- **Responsive**: Mobile-friendly layout

---

## Environment Variables

### Backend `.env`
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/sawmill
JWT_SECRET=your_secret_key_here
```

### Frontend `.env`
```
VITE_API_URL=http://localhost:5000/api
```

---

## Build Order

1. ✅ Backend: Setup Express server, MongoDB connection
2. ✅ Backend: Auth system (JWT, roles)
3. ✅ Backend: Wood inventory CRUD
4. ✅ Backend: Plan upload + wood calculator
5. ✅ Backend: Orders system
6. ✅ Frontend: Vite + React setup, routing
7. ✅ Frontend: Auth pages (Login/Register)
8. ✅ Frontend: User Dashboard (plan upload + results)
9. ✅ Frontend: Admin Dashboard (inventory + orders)
10. ✅ Polish: Design, animations, responsive layout
