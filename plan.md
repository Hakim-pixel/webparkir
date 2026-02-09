# Plan for "Website Parkir" (Parking System)

Based on the provided specifications and the request for a simple React + Laravel implementation.

## Project Structure
- `/backend`: Laravel 11 (API)
- `/frontend`: React + Vite (UI)

## 1. Database Schema (based on ERD specs)
I will implement the following tables (Migrations):

1.  **`users`**
    - `id` (PK)
    - `username` (String, Unique)
    - `password` (String, Hashed)
    - `role` (Enum: 'admin', 'petugas')
    - `created_at`, `updated_at`

2.  **`jenis_kendaraan`** (Vehicle Types)
    - `id` (PK)
    - `nama_kendaraan` (String: Motor, Mobil, etc.)
    - `tarif_per_jam` (Integer)

3.  **`transaksi_parkir`** (Parking Transactions)
    - `id` (PK) - Can serve as Ticket ID
    - `no_polisi` (String)
    - `jenis_kendaraan_id` (FK -> jenis_kendaraan)
    - `waktu_masuk` (DateTime)
    - `waktu_keluar` (DateTime, Nullable)
    - `biaya` (Integer, Nullable)
    - `status` (Enum: 'masuk', 'keluar')
    - `user_id` (FK -> users, the officer who input it)

## 2. API Endpoints (Laravel)
- **Auth**: `POST /login`, `POST /logout`
- **Vehicle Types**: `GET /types`, `POST /types`, `PUT /types/{id}`, `DELETE /types/{id}`
- **Users (Admin)**: `GET /users`, `POST /users`, ...
- **Parking**:
    - `POST /parkir/masuk` (Input: no_polisi, jenis_kendaraan_id)
    - `GET /parkir/status/{no_polisi}` (Check status/Get info)
    - `POST /parkir/keluar` (Input: no_polisi/id, calculates cost)
    - `GET /parkir/laporan` (Daily report)

## 3. Frontend (React)
- **Styling**: TailwindCSS (Modern, clean UI).
- **Pages**:
    - **Login**: Auth screen.
    - **Admin Dashboard**:
        - Manage Users (CRUD).
        - Manage Rates/Vehicle Types.
        - View Reports.
    - **Officer (Petugas) Dashboard**:
        - **Park In**: Form to enter Plate Number & Select Type.
        - **Park Out**: Search Plate -> Show Bill -> Confirm Payment.
        - **Recent History**: List of parked cars.

## Step-by-Step Implementation
1.  **Initialize**: Setup Laravel and React projects.
2.  **Backend**: create migrations, models, and controllers.
3.  **Frontend**: Setup Tailwind, Router, and Axios.
4.  **Features**: Implement Login, then Admin features, then Parking features.
5.  **Refinement**: Ensure "Premium" look and "Simple" code flow.
