-- ============================================================
-- MIGRASI HYBRID: Skema Existing + Fitur Baru
-- ============================================================
-- Menambahkan RLS, Triggers, Views, dan tabel baru
-- TANPA menghapus tabel yang sudah ada
-- ============================================================

-- ============================================================
-- 1. EXTENSIONS
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 2. TAMBAH ENUM (jika belum ada)
-- ============================================================
DO $$ BEGIN
    CREATE TYPE attachment_entity_type AS ENUM ('assignment', 'submission');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================
-- 3. TAMBAH TABEL BARU
-- ============================================================

-- 3a. TEACHER_SUBJECTS (mapping guru-mapel-kelas per semester)
CREATE TABLE IF NOT EXISTS public.teacher_subjects (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    teacher_id  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id  UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    class_id    UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    semester    TEXT NOT NULL DEFAULT 'Ganjil',
    school_year TEXT NOT NULL DEFAULT '2025/2026',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(teacher_id, subject_id, class_id, semester, school_year)
);

-- 3b. ATTACHMENTS (penyimpanan file terpusat)
CREATE TABLE IF NOT EXISTS public.attachments (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_url    TEXT NOT NULL,
    file_name   TEXT NOT NULL,
    file_size   INTEGER NOT NULL DEFAULT 0,
    file_type   TEXT NOT NULL DEFAULT 'application/octet-stream',
    entity_type attachment_entity_type NOT NULL,
    entity_id   UUID NOT NULL,
    uploader_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 4. TAMBAH TRIGGER FUNCTIONS
-- ============================================================

-- 4a. Auto-update updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4b. Auto-set status 'late' jika lewat deadline
CREATE OR REPLACE FUNCTION public.check_late_submission()
RETURNS TRIGGER AS $$
DECLARE
    v_deadline TIMESTAMPTZ;
BEGIN
    SELECT deadline INTO v_deadline FROM public.assignments WHERE id = NEW.assignment_id;
    IF v_deadline IS NOT NULL AND NEW.submitted_at > v_deadline THEN
            NEW.status = 'telat';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4c. Auto-set graded_at ketika nilai diisi
CREATE OR REPLACE FUNCTION public.set_graded_at()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.nilai IS NOT NULL AND OLD.nilai IS NULL THEN
        NEW.graded_at = NOW();
        NEW.status = 'sudah_dinilai';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 5. PASANG TRIGGER KE TABEL EXISTING
-- ============================================================

-- Trigger updated_at untuk tabel yang ada (tambah kolom updated_at dulu jika belum)
DO $$ BEGIN
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

DO $$ BEGIN
    ALTER TABLE public.classes ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

DO $$ BEGIN
    ALTER TABLE public.subjects ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

DO $$ BEGIN
    ALTER TABLE public.assignments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

DO $$ BEGIN
    ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

-- Drop existing trigger dulu, lalu create ulang
DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
DROP TRIGGER IF EXISTS trg_classes_updated_at ON public.classes;
DROP TRIGGER IF EXISTS trg_subjects_updated_at ON public.subjects;
DROP TRIGGER IF EXISTS trg_assignments_updated_at ON public.assignments;
DROP TRIGGER IF EXISTS trg_submissions_updated_at ON public.submissions;
DROP TRIGGER IF EXISTS trg_submissions_late_check ON public.submissions;
DROP TRIGGER IF EXISTS trg_submissions_graded ON public.submissions;

CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_classes_updated_at
    BEFORE UPDATE ON public.classes
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_subjects_updated_at
    BEFORE UPDATE ON public.subjects
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_assignments_updated_at
    BEFORE UPDATE ON public.assignments
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_submissions_updated_at
    BEFORE UPDATE ON public.submissions
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_submissions_late_check
    BEFORE INSERT ON public.submissions
    FOR EACH ROW EXECUTE FUNCTION public.check_late_submission();

CREATE TRIGGER trg_submissions_graded
    BEFORE UPDATE ON public.submissions
    FOR EACH ROW
    WHEN (OLD.nilai IS NULL AND NEW.nilai IS NOT NULL)
    EXECUTE FUNCTION public.set_graded_at();

-- ============================================================
-- 6. ROW LEVEL SECURITY (RLS)
-- ============================================================

-- 6a. Enable RLS (aman dijalankan berulang)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attachments ENABLE ROW LEVEL SECURITY;

-- 6b. Drop existing policies (biar idempotent)
DO $$ DECLARE
    pol RECORD;
BEGIN
    FOR pol IN SELECT policyname, tablename FROM pg_policies WHERE schemaname = 'public' LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
    END LOOP;
END $$;

-- 6c. Helper function untuk cek role
CREATE OR REPLACE FUNCTION public.current_user_staff_role()
RETURNS TEXT AS $$
BEGIN
    RETURN (
        SELECT role::TEXT FROM public.profiles WHERE id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ==================== PROFILES ====================
CREATE POLICY "profiles_select_own_or_admin"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id OR public.current_user_staff_role() IN ('admin', 'guru'));

CREATE POLICY "profiles_update_own_or_admin"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id OR public.current_user_staff_role() = 'admin')
    WITH CHECK (auth.uid() = id OR public.current_user_staff_role() = 'admin');

CREATE POLICY "profiles_insert_own"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_delete_admin"
    ON public.profiles FOR DELETE
    USING (public.current_user_staff_role() = 'admin');

-- ==================== CLASSES ====================
CREATE POLICY "classes_select_all"
    ON public.classes FOR SELECT USING (true);

CREATE POLICY "classes_insert_admin"
    ON public.classes FOR INSERT WITH CHECK (public.current_user_staff_role() = 'admin');

CREATE POLICY "classes_update_admin"
    ON public.classes FOR UPDATE USING (public.current_user_staff_role() = 'admin')
    WITH CHECK (public.current_user_staff_role() = 'admin');

CREATE POLICY "classes_delete_admin"
    ON public.classes FOR DELETE USING (public.current_user_staff_role() = 'admin');

-- ==================== SUBJECTS ====================
CREATE POLICY "subjects_select_all"
    ON public.subjects FOR SELECT USING (true);

CREATE POLICY "subjects_insert_admin"
    ON public.subjects FOR INSERT WITH CHECK (public.current_user_staff_role() = 'admin');

CREATE POLICY "subjects_update_admin"
    ON public.subjects FOR UPDATE USING (public.current_user_staff_role() = 'admin')
    WITH CHECK (public.current_user_staff_role() = 'admin');

CREATE POLICY "subjects_delete_admin"
    ON public.subjects FOR DELETE USING (public.current_user_staff_role() = 'admin');

-- ==================== STUDENTS ====================
CREATE POLICY "students_select_admin_guru"
    ON public.students FOR SELECT
    USING (public.current_user_staff_role() IN ('admin', 'guru'));

CREATE POLICY "students_insert_admin"
    ON public.students FOR INSERT WITH CHECK (public.current_user_staff_role() = 'admin');

CREATE POLICY "students_update_admin"
    ON public.students FOR UPDATE USING (public.current_user_staff_role() = 'admin')
    WITH CHECK (public.current_user_staff_role() = 'admin');

CREATE POLICY "students_delete_admin"
    ON public.students FOR DELETE USING (public.current_user_staff_role() = 'admin');

-- ==================== TEACHER_SUBJECTS ====================
CREATE POLICY "ts_select_related"
    ON public.teacher_subjects FOR SELECT
    USING (public.current_user_staff_role() IN ('admin', 'guru'));

CREATE POLICY "ts_insert_admin"
    ON public.teacher_subjects FOR INSERT WITH CHECK (public.current_user_staff_role() IN ('admin', 'guru'));

CREATE POLICY "ts_update_admin"
    ON public.teacher_subjects FOR UPDATE USING (public.current_user_staff_role() IN ('admin', 'guru'))
    WITH CHECK (public.current_user_staff_role() IN ('admin', 'guru'));

CREATE POLICY "ts_delete_admin"
    ON public.teacher_subjects FOR DELETE USING (public.current_user_staff_role() = 'admin');

-- ==================== ASSIGNMENTS ====================
CREATE POLICY "assignments_select_all"
    ON public.assignments FOR SELECT USING (true);

CREATE POLICY "assignments_insert_guru_admin"
    ON public.assignments FOR INSERT
    WITH CHECK (public.current_user_staff_role() IN ('admin', 'guru'));

CREATE POLICY "assignments_update_guru_admin"
    ON public.assignments FOR UPDATE
    USING (public.current_user_staff_role() IN ('admin', 'guru'))
    WITH CHECK (public.current_user_staff_role() IN ('admin', 'guru'));

CREATE POLICY "assignments_delete_admin"
    ON public.assignments FOR DELETE
    USING (public.current_user_staff_role() = 'admin');

-- ==================== QUIZ QUESTIONS & OPTIONS ====================
CREATE POLICY "quizq_select_all"
    ON public.quiz_questions FOR SELECT USING (true);

CREATE POLICY "quizq_insert_guru_admin"
    ON public.quiz_questions FOR INSERT
    WITH CHECK (public.current_user_staff_role() IN ('admin', 'guru'));

CREATE POLICY "quizq_update_guru_admin"
    ON public.quiz_questions FOR UPDATE
    USING (public.current_user_staff_role() IN ('admin', 'guru'))
    WITH CHECK (public.current_user_staff_role() IN ('admin', 'guru'));

CREATE POLICY "quizq_delete_admin"
    ON public.quiz_questions FOR DELETE USING (public.current_user_staff_role() = 'admin');

CREATE POLICY "quizopt_select_all"
    ON public.quiz_options FOR SELECT USING (true);

CREATE POLICY "quizopt_insert_guru_admin"
    ON public.quiz_options FOR INSERT
    WITH CHECK (public.current_user_staff_role() IN ('admin', 'guru'));

CREATE POLICY "quizopt_delete_admin"
    ON public.quiz_options FOR DELETE USING (public.current_user_staff_role() = 'admin');

-- ==================== SUBMISSIONS ====================
CREATE POLICY "submissions_select_related"
    ON public.submissions FOR SELECT
    USING (
        public.current_user_staff_role() IN ('admin', 'guru')
        OR student_id = auth.uid()
    );

CREATE POLICY "submissions_insert_student"
    ON public.submissions FOR INSERT
    WITH CHECK (student_id = auth.uid());

CREATE POLICY "submissions_update_guru_admin"
    ON public.submissions FOR UPDATE
    USING (public.current_user_staff_role() IN ('admin', 'guru'))
    WITH CHECK (public.current_user_staff_role() IN ('admin', 'guru'));

CREATE POLICY "submissions_delete_admin"
    ON public.submissions FOR DELETE USING (public.current_user_staff_role() = 'admin');

-- ==================== QUIZ ANSWERS ====================
CREATE POLICY "qa_select_related"
    ON public.quiz_answers FOR SELECT
    USING (
        public.current_user_staff_role() IN ('admin', 'guru')
        OR submission_id IN (
            SELECT id FROM public.submissions WHERE student_id = auth.uid()
        )
    );

CREATE POLICY "qa_insert_student"
    ON public.quiz_answers FOR INSERT
    WITH CHECK (
        submission_id IN (SELECT id FROM public.submissions WHERE student_id = auth.uid())
    );

CREATE POLICY "qa_delete_admin"
    ON public.quiz_answers FOR DELETE USING (public.current_user_staff_role() = 'admin');

-- ==================== ATTACHMENTS ====================
CREATE POLICY "attachments_select_related"
    ON public.attachments FOR SELECT
    USING (public.current_user_staff_role() IN ('admin', 'guru'));

CREATE POLICY "attachments_insert_own"
    ON public.attachments FOR INSERT
    WITH CHECK (uploader_id = auth.uid());

CREATE POLICY "attachments_delete_own_or_admin"
    ON public.attachments FOR DELETE
    USING (uploader_id = auth.uid() OR public.current_user_staff_role() = 'admin');

-- ============================================================
-- 7. INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_assignments_deadline ON public.assignments(deadline);
CREATE INDEX IF NOT EXISTS idx_submissions_assignment ON public.submissions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student ON public.submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON public.submissions(status);
CREATE INDEX IF NOT EXISTS idx_quizq_assignment ON public.quiz_questions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_quizopt_question ON public.quiz_options(question_id);
CREATE INDEX IF NOT EXISTS idx_qa_submission ON public.quiz_answers(submission_id);
CREATE INDEX IF NOT EXISTS idx_attachments_entity ON public.attachments(entity_type, entity_id);

-- ============================================================
-- 8. VIEWS
-- ============================================================

-- 8a. View assignments dengan info lengkap
CREATE OR REPLACE VIEW public.v_assignments AS
SELECT
    a.id,
    a.judul AS title,
    a.deskripsi AS description,
    a.tipe_tugas AS type,
    a.deadline AS due_date,
    a.created_at,
    a.updated_at,
    sub.nama_mapel AS subject_name,
    sub.id AS subject_id,
    c.nama_kelas AS class_name,
    c.id AS class_id,
    p.nama AS teacher_name,
    (SELECT COUNT(*) FROM public.submissions s WHERE s.assignment_id = a.id) AS total_submissions,
    (SELECT COUNT(*) FROM public.submissions s WHERE s.assignment_id = a.id AND s.status = 'sudah_dinilai') AS graded_count
FROM public.assignments a
JOIN public.subjects sub ON sub.id = a.subject_id
JOIN public.classes c ON c.id = a.kelas_id
JOIN public.profiles p ON p.id = a.created_by;

-- 8b. View submissions dengan info lengkap
CREATE OR REPLACE VIEW public.v_submissions AS
SELECT
    s.id,
    s.assignment_id,
    s.student_id,
    s.submitted_at,
    s.jawaban_text AS content,
    s.file_url,
    s.file_name,
    s.status,
    s.nilai AS score,
    s.feedback,
    s.graded_at,
    s.graded_by,
    s.created_at,
    a.judul AS assignment_title,
    a.deadline AS due_date,
    sub.nama_mapel AS subject_name,
    c.nama_kelas AS class_name,
    st.nama AS student_name,
    st.kode_reg AS student_code,
    p.nama AS graded_by_name
FROM public.submissions s
JOIN public.assignments a ON a.id = s.assignment_id
JOIN public.subjects sub ON sub.id = a.subject_id
JOIN public.classes c ON c.id = a.kelas_id
JOIN public.students st ON st.id = s.student_id
LEFT JOIN public.profiles p ON p.id = s.graded_by;

-- 8c. View quiz dengan jumlah soal
CREATE OR REPLACE VIEW public.v_quiz_details AS
SELECT
    a.id AS assignment_id,
    a.judul AS assignment_title,
    COUNT(qq.id) AS total_questions,
    SUM(qq.poin) AS total_points
FROM public.assignments a
JOIN public.quiz_questions qq ON qq.assignment_id = a.id
WHERE a.tipe_tugas = 'pilihan_ganda'
GROUP BY a.id, a.judul;

-- ============================================================
-- 9. FUNGSI BANTUAN
-- ============================================================

-- Hitung otomatis nilai quiz berdasarkan jawaban
CREATE OR REPLACE FUNCTION public.calculate_quiz_score(p_submission_id UUID)
RETURNS NUMERIC AS $$
DECLARE
    v_total NUMERIC;
BEGIN
    SELECT COALESCE(SUM(qa.poin_diperoleh), 0)
    INTO v_total
    FROM public.quiz_answers qa
    WHERE qa.submission_id = p_submission_id;

    UPDATE public.submissions
    SET nilai = v_total
    WHERE id = p_submission_id;

    RETURN v_total;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- END OF MIGRATION
-- ============================================================
