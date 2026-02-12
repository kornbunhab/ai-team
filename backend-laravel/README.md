# Ai Team Tool Hub — Laravel Backend

## Setup on Hostinger

### 1. Upload files
Upload the entire `backend-laravel/` folder contents to your Hostinger public_html or subdomain directory.

### 2. Install dependencies
```bash
cd /path/to/backend
composer install --optimize-autoloader --no-dev
```

### 3. Configure environment
```bash
cp .env.example .env
php artisan key:generate
```

Edit `.env` with your MySQL credentials:
```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=u839507206_app
DB_USERNAME=your_db_user
DB_PASSWORD=your_db_password
```

### 4. Run migrations
```bash
php artisan migrate
php artisan db:seed
```

### 5. Set permissions
```bash
chmod -R 775 storage bootstrap/cache
```

### 6. Point domain
Point your domain/subdomain document root to `/backend-laravel/public/`

---

## API Routes Summary

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/send-otp` | — | Send OTP to email |
| POST | `/api/auth/verify-otp` | — | Verify OTP & login |
| POST | `/api/auth/login` | — | Email + password login |
| POST | `/api/auth/signup` | — | Register new user |
| POST | `/api/auth/logout` | Bearer | Logout |
| GET | `/api/auth/me` | Bearer | Current user info |
| GET | `/api/me/api-key` | Bearer | Get API key status |
| POST | `/api/me/api-key` | Bearer | Save API key |
| POST | `/api/me/api-key/test` | Bearer | Test API key |
| POST | `/api/tools/{slug}` | Bearer + Sub | Generate AI content |
| GET | `/api/tools/history` | Bearer | Get tool run history |
| POST | `/api/payment/generate-qr` | Bearer | Generate KHQR |
| POST | `/api/payment/check-status` | Bearer | Check payment status |
| POST | `/api/admin/login` | — | Admin login |
| GET | `/api/admin/stats` | Admin | Dashboard stats |
| GET | `/api/admin/users` | Admin | List users |
| GET | `/api/admin/users/{id}` | Admin | User detail |
| PATCH | `/api/admin/users/{id}` | Admin | Update user |
| GET | `/api/admin/smtp` | Admin | Get SMTP settings |
| POST | `/api/admin/smtp` | Admin | Save SMTP settings |
| POST | `/api/admin/smtp/test` | Admin | Test SMTP |
| POST | `/api/admin/change-password` | Admin | Change admin password |

## ABA PayWay Setup

Add your ABA PayWay credentials to `.env`:
```
ABA_PAYWAY_MERCHANT_ID=your_merchant_id
ABA_PAYWAY_API_KEY=your_api_key
ABA_PAYWAY_API_URL=https://checkout.payway.com.kh/api
```
