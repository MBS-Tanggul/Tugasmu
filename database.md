## Table `profiles`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `nama` | `text` |  |
| `role` | `staff_role` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `classes`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `nama_kelas` | `text` |  |
| `wali_kelas_id` | `uuid` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `subjects`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `nama_mapel` | `text` |  |
| `guru_id` | `uuid` |  |
| `kelas_id` | `uuid` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `students`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `nama` | `text` |  |
| `kode_reg` | `text` |  Unique |
| `pin_hash` | `text` |  |
| `kelas_id` | `uuid` |  |
| `is_active` | `bool` |  |
| `created_at` | `timestamptz` |  |

## Table `student_sessions`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `student_id` | `uuid` |  |
| `token` | `text` |  Unique |
| `expires_at` | `timestamptz` |  |
| `created_at` | `timestamptz` |  |

## Table `assignments`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `subject_id` | `uuid` |  |
| `kelas_id` | `uuid` |  |
| `tipe_tugas` | `assignment_type` |  |
| `judul` | `text` |  |
| `deskripsi` | `text` |  Nullable |
| `deadline` | `timestamptz` |  |
| `created_by` | `uuid` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `quiz_questions`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `assignment_id` | `uuid` |  |
| `pertanyaan` | `text` |  |
| `poin` | `numeric` |  |
| `urutan` | `int4` |  |
| `created_at` | `timestamptz` |  |

## Table `quiz_options`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `question_id` | `uuid` |  |
| `opsi_text` | `text` |  |
| `is_correct` | `bool` |  |
| `urutan` | `int4` |  |

## Table `submissions`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `assignment_id` | `uuid` |  |
| `student_id` | `uuid` |  |
| `file_url` | `text` |  Nullable |
| `file_name` | `text` |  Nullable |
| `jawaban_text` | `text` |  Nullable |
| `submitted_at` | `timestamptz` |  Nullable |
| `status` | `submission_status` |  |
| `nilai` | `numeric` |  Nullable |
| `feedback` | `text` |  Nullable |
| `graded_at` | `timestamptz` |  Nullable |
| `graded_by` | `uuid` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `quiz_answers`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `submission_id` | `uuid` |  |
| `question_id` | `uuid` |  |
| `selected_option_id` | `uuid` |  Nullable |
| `is_correct` | `bool` |  |
| `poin_diperoleh` | `numeric` |  |

## Table `teacher_subjects`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `teacher_id` | `uuid` |  |
| `subject_id` | `uuid` |  |
| `class_id` | `uuid` |  |
| `semester` | `text` |  |
| `school_year` | `text` |  |
| `created_at` | `timestamptz` |  |

## Table `attachments`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `file_url` | `text` |  |
| `file_name` | `text` |  |
| `file_size` | `int4` |  |
| `file_type` | `text` |  |
| `entity_type` | `attachment_entity_type` |  |
| `entity_id` | `uuid` |  |
| `uploader_id` | `uuid` |  |
| `created_at` | `timestamptz` |  |

