-- =====================================================================
-- MIGRACIÓN: Meta Pixel + Redes sociales adicionales
-- Ejecutar en el SQL Editor de Supabase (proyecto ya existente).
-- No borra ni afecta datos existentes en store_config.
-- =====================================================================

alter table store_config
  add column if not exists meta_pixel_id text,
  add column if not exists facebook_url text,
  add column if not exists tiktok_url text,
  add column if not exists twitter_url text,
  add column if not exists youtube_url text,
  add column if not exists linkedin_url text;

-- Nota: instagram_url y whatsapp_number ya existían desde el schema original,
-- no se tocan aquí.
