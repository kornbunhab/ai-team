# API Endpoints Specification

Base URL: `https://api.aiteamtool.com`

All authenticated endpoints require: `Authorization: Bearer <token>`

---

## Auth

### POST /auth/send-otp
Send OTP code to email.
- Body: `{ "email": "string" }`
- Response: `{ "success": true, "message": "OTP sent" }`

### POST /auth/verify-otp
Verify OTP and login.
- Body: `{ "email": "string", "code": "string" }`
- Response:
```json
{
  "token": "string",
  "user": {
    "id": "string",
    "email": "string",
    "role": "user|admin",
    "access_override": false,
    "is_banned": false
  },
  "subscription": {
    "status": "active|expired|none",
    "expires_at": "ISO date string|null"
  }
}
```

---

## User (authenticated)

### GET /me/api-key
Get user's API key status.
- Response: `{ "provider": "google", "is_saved": true, "masked_key": "AIza****1234" }`

### POST /me/api-key
Save/update API key.
- Body: `{ "api_key": "string" }`
- Response: `{ "success": true }`

### POST /me/api-key/test
Test saved API key.
- Response: `{ "success": true, "message": "Key is valid" }`

---

## Tools (authenticated, requires active subscription)

### POST /tools/suno-lyric
- Body: `{ "language": "string", "genre": "string", "mood": "string", "topic": "string", "hook_line": "string" }`
- Response: `{ "id": "uuid", "tool_slug": "suno-lyric", "input_json": {...}, "output_text": "string", "created_at": "ISO" }`

### POST /tools/image-prompt
- Body: `{ "type": "logo|banner|poster", "brand_name": "string", "colors": "string", "style": "string", "aspect_ratio": "string" }`
- Response: ToolRun object

### POST /tools/video-prompt
- Body: `{ "platform": "Sora|Kling|Gemini|Luma|Runway", "idea": "string", "duration": "string", "ratio": "string", "camera_style": "string" }`
- Response: ToolRun object

### POST /tools/media-analyst/image
- Body: multipart/form-data with file
- Response: ToolRun object

### POST /tools/media-analyst/video
- Body: multipart/form-data with file
- Response: ToolRun object

### POST /tools/khmer-caption
- Body: `{ "topic": "string", "tone": "string", "platform": "string" }`
- Response: ToolRun object

### POST /tools/content-calendar
- Body: `{ "niche": "string", "platform": "string" }`
- Response: ToolRun object

### POST /tools/ad-copy
- Body: `{ "platform": "string", "product": "string", "offer": "string", "pain_point": "string", "benefit": "string", "audience": "string", "cta": "string" }`
- Response: ToolRun object

### GET /tools/history?slug=suno-lyric
Get tool run history for current user.
- Response: `ToolRun[]`

---

## Admin (authenticated, role=admin)

### GET /admin/stats
- Response: `{ "total_users": 5, "active_subscriptions": 3, "access_overrides": 2, "banned_users": 1 }`

### GET /admin/users?search=query
List users with optional search.
- Response: `User[]`

### GET /admin/users/:id
Get single user detail.
- Response: `User & { subscription_expires_at: "ISO" }`

### PATCH /admin/users/:id
Update user.
- Body: `{ "access_override": bool, "is_banned": bool, "banned_reason": "string", "subscription_expires_at": "ISO" }`
- Response: `{ "success": true }`

### GET /admin/smtp
Get SMTP config (password not returned).
- Response: `SmtpSettings`

### POST /admin/smtp
Save SMTP config.
- Body: `SmtpSettings & { password?: "string" }`
- Response: `{ "success": true }`

### POST /admin/smtp/test
Send test email.
- Body: `{ "test_email": "string" }`
- Response: `{ "success": true, "message": "Email sent" }`

### POST /admin/change-password
Change admin password.
- Body: `{ "current_password": "string", "new_password": "string" }`
- Response: `{ "success": true }`

---

## Data Models

### User
```
id, email, role (user|admin), access_override (bool), is_banned (bool), banned_reason, created_at
```

### Subscription
```
status (active|expired|none), expires_at (ISO date)
```

### ToolRun
```
id (uuid), tool_slug, input_json (JSON), output_text (text), user_id, created_at
```

### SmtpSettings
```
host, port, username, password_saved (bool), secure (tls|ssl|none), from_email, from_name, is_active
```

### ApiKey
```
provider, is_saved (bool), masked_key
```
