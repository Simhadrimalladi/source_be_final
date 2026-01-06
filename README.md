# Employee Management Backend (Node + Express + MongoDB)

This backend supports:
- Mock authentication (email + password) with JWT
- Employee CRUD
- Profile image upload (multipart) OR base64 string
- Search + filter (name, gender, active)

## 1) Setup

```bash
cd employee-mgmt-backend
npm i
cp .env.example .env
npm run dev
```

> Ensure MongoDB is running locally, or update `MONGO_URI` in `.env`.

## 2) Demo Login (Mock)

`POST /api/auth/login`
- If the email does not exist yet, the user is auto-created.

Body:
```json
{ "email": "admin@demo.com", "password": "Admin@123" }
```

Response:
```json
{ "token": "...", "user": { "id": "...", "email": "admin@demo.com" } }
```

Use the token as:

`Authorization: Bearer <token>`

## 3) Employees API

### List (with filters)
`GET /api/employees?q=&gender=&active=true&page=1&limit=20`

### Create (JSON)
`POST /api/employees`
```json
{
  "fullName": "John Doe",
  "gender": "Male",
  "dob": "1999-01-20",
  "state": "Telangana",
  "isActive": true,
  "profileImageBase64": "data:image/png;base64,..." 
}
```

### Create/Update with file upload
Send `multipart/form-data` with fields + `profileImage` file.

### Update
`PUT /api/employees/:id`

### Toggle Active
`PATCH /api/employees/:id/toggle`

### Delete
`DELETE /api/employees/:id`

## Notes
- Uploaded images are served from `/uploads`.
- For assignment/demo this is intentionally simple.
