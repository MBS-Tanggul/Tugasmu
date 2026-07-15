# 📚 Tugasmu — Sistem Pengumpulan Tugas Siswa

Platform berbasis web untuk mengelola pengumpulan tugas siswa, dibangun dengan **Next.js 15** + **Supabase**.

---

## ✨ Fitur Lengkap

| Modul | Fitur |
|-------|-------|
| **Auth** | Register, Login, Logout, Forgot Password (Supabase Auth) |
| **Role** | Admin, Guru, Siswa — dengan RLS (Row Level Security) |
| **Master Data** | CRUD Kelas, Mata Pelajaran, Guru, Siswa |
| **Penugasan** | Buat tugas, lampirkan file, tentukan tenggat (due_date) |
| **Pengumpulan** | Siswa kumpulkan jawaban, auto-detect keterlambatan |
| **Penilaian** | Guru beri nilai + feedback, tracking graded_by + graded_at |
| **Keamanan** | RLS policies di semua tabel, middleware redirect |

---

## 🗂️ ERD

![ERD](./docs/erd.png)

**Custom Entities (9 tabel di `public` schema):**
- `profiles` — extends `auth.users`
- `classes` — data kelas
- `subjects` — mata pelajaran
- `teacher_subjects` — mapping guru-mapel-kelas per semester
- `assignments` — tugas
- `submissions` — pengumpulan tugas
- `attachments` — file terpusat
- `assignment_attachments` — lampiran tugas (M:N)
- `submission_attachments` — lampiran jawaban (M:N)

**Built-in Auth (dari Supabase):**
- `auth.users` — user credentials
- `auth.sessions` — session management

---

## 🚀 Setup Supabase

### 1. Buat Project di [supabase.com](https://supabase.com)

### 2. Jalankan SQL Schema

```
Buka Supabase Dashboard → SQL Editor → Paste file `supabase-schema.sql` → Run
```

File ini sudah termasuk:
- DDL semua tabel dengan constraints
- Enum types (`user_role`, `assignment_type`, `submission_status`)
- Indexes untuk performa query
- Triggers:
  - `set_updated_at()` — auto-update kolom `updated_at`
  - `check_late_submission()` — otomatis set status `'late'` jika lewat due_date
  - `set_graded_at()` — set `graded_at` + status `'graded'` ketika score diisi
  - `handle_new_user()` — auto-create profile saat user register
- **Row Level Security (RLS)** di semua tabel
- **Views** `v_assignments` dan `v_submissions` untuk query mudah

### 3. Setup Auth

```
Supabase Dashboard → Authentication → Settings
  - Site URL: http://localhost:3000
  - Redirect URLs: http://localhost:3000/**
```

### 4. Setup Storage (untuk upload file)

```
Supabase Dashboard → Storage → Create bucket
  - Bucket name: tugasmu
  - Public bucket: true
```

### 5. Ambil API Keys

```
Supabase Dashboard → Project Settings → API
  - Project URL → isi NEXT_PUBLIC_SUPABASE_URL
  - anon public key → isi NEXT_PUBLIC_SUPABASE_ANON_KEY
```

---

## 💻 Setup Aplikasi

```bash
# 1. Clone & masuk folder
cd tugasmu

# 2. Install dependencies
npm install

# 3. Copy env file
copy .env.example .env.local
# Isi .env.local dengan Supabase credentials

# 4. Jalankan development server
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

---

## 📁 Struktur Folder

```
src/
├── app/
│   ├── (auth)/           # Login, Register, Forgot Password
│   │   ├── login/
│   │   ├── register/
│   │   └── forgot-password/
│   ├── dashboard/        # Dashboard per role
│   │   ├── admin/
│   │   ├── teacher/
│   │   └── student/
│   ├── assignments/      # CRUD Tugas
│   │   └── [id]/         # Detail Tugas + Form Pengumpulan
│   ├── submissions/      # Daftar Pengumpulan
│   │   └── [id]/         # Detail + Penilaian
│   ├── classes/          # CRUD Kelas (admin)
│   ├── subjects/         # CRUD Mata Pelajaran (admin)
│   └── users/            # Manajemen Pengguna (admin)
├── components/
│   ├── layout/           # Sidebar
│   └── ui/               # Komponen UI reusable
├── lib/
│   ├── api.ts            # Semua fungsi API (Supabase client)
│   ├── supabase.ts       # Supabase client (browser)
│   ├── supabase-server.ts# Supabase client (server)
│   ├── utils.ts          # Helper: formatDate, getTimeRemaining, dll
│   ├── constants.ts      # Route constants, enums
│   └── cn.ts             # Tailwind class merger
├── types/
│   └── database.ts       # TypeScript interfaces
└── middleware.ts          # Auth middleware (route protection)
```

---

## 🔐 Role & Akses

| Role | Akses |
|------|-------|
| **Admin** | Semua data master (kelas, mapel, users), lihat semua tugas & pengumpulan |
| **Teacher** | CRUD tugas milik sendiri, nilai pengumpulan, lihat profile guru/siswa |
| **Student** | Lihat tugas, kumpulkan tugas, lihat nilai sendiri |

---

## 📄 API Endpoints (via Supabase Client)

Semua API sudah di-export di `src/lib/api.ts`:

- **Auth:** `signUp`, `signIn`, `signOut`, `getCurrentUser`, `getCurrentProfile`
- **Profiles:** `getProfiles`, `updateProfile`
- **Classes:** `getClasses`, `createClass`, `updateClass`, `deleteClass`
- **Subjects:** `getSubjects`, `createSubject`, `updateSubject`, `deleteSubject`
- **Assignments:** `getAssignments`, `getAssignment`, `createAssignment`, `updateAssignment`, `deleteAssignment`
- **Submissions:** `getSubmissions`, `getMySubmission`, `createSubmission`, `gradeSubmission`
- **Files:** `uploadFile`, `createAttachment`
