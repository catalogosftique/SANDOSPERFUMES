import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Faltan las variables VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. ' +
    'Copia .env.example como .env y completa tus credenciales de Supabase.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Nombres de buckets de Supabase Storage usados por el panel
export const BUCKETS = {
  BRAND_ASSETS: 'brand-assets',
  PRODUCT_IMAGES: 'product-images',
  BANNER_IMAGES: 'banner-images',
};

/**
 * Sube un archivo a un bucket de Storage y devuelve su URL pública.
 */
export async function uploadFile(bucket, file, pathPrefix = '') {
  const ext = file.name.split('.').pop();
  const fileName = `${pathPrefix}${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(fileName, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
  return data.publicUrl;
}
