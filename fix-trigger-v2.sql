-- Drop trigger lama
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Trigger baru: handle duplicate gracefully
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, nama, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data ->> 'nama', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data ->> 'role', 'guru')
    )
    ON CONFLICT (id) DO UPDATE SET
        nama = EXCLUDED.nama,
        role = EXCLUDED.role;
    RETURN NEW;
EXCEPTION WHEN OTHERS THEN
    -- Kalau gagal, tetap izinkan user dibuat
    RAISE WARNING 'Gagal buat profile: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();
