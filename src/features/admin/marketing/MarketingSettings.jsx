import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Field, Input } from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

const REDES = [
  { key: 'facebook_url', label: 'Facebook (URL)', placeholder: 'https://facebook.com/tu_marca' },
  { key: 'instagram_url', label: 'Instagram (URL)', placeholder: 'https://instagram.com/tu_marca' },
  { key: 'tiktok_url', label: 'TikTok (URL)', placeholder: 'https://tiktok.com/@tu_marca' },
  { key: 'twitter_url', label: 'X / Twitter (URL)', placeholder: 'https://x.com/tu_marca' },
  { key: 'youtube_url', label: 'YouTube (URL)', placeholder: 'https://youtube.com/@tu_marca' },
  { key: 'linkedin_url', label: 'LinkedIn (URL)', placeholder: 'https://linkedin.com/company/tu_marca' },
];

export default function MarketingSettings() {
  const [config, setConfig] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadConfig();
  }, []);

  async function loadConfig() {
    const { data, error } = await supabase
      .from('store_config')
      .select('*')
      .eq('id', 1)
      .single();
    if (!error) setConfig(data);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const { error } = await supabase
        .from('store_config')
        .update({
          meta_pixel_id: config.meta_pixel_id,
          facebook_url: config.facebook_url,
          instagram_url: config.instagram_url,
          tiktok_url: config.tiktok_url,
          twitter_url: config.twitter_url,
          youtube_url: config.youtube_url,
          linkedin_url: config.linkedin_url,
          updated_at: new Date().toISOString(),
        })
        .eq('id', 1);

      if (error) throw error;
      setMessage('Cambios guardados. El storefront tomará estos datos cuando esté conectado.');
    } catch (err) {
      setMessage('No se pudo guardar. ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!config) return <p className="text-muted text-sm">Cargando configuración…</p>;

  return (
    <div className="max-w-xl">
      <div className="eyebrow mb-2">CMS</div>
      <h1 className="font-serif text-3xl mb-8">Meta Ads y redes sociales</h1>

      <form onSubmit={handleSave} className="bg-charcoal border border-line-strong p-8">
        <Field label="Meta Pixel ID">
          <Input
            value={config.meta_pixel_id || ''}
            onChange={(e) => setConfig({ ...config, meta_pixel_id: e.target.value })}
            placeholder="123456789012345"
          />
        </Field>
        <p className="text-xs text-muted -mt-3 mb-6">
          Lo encuentras en Meta Events Manager → Orígenes de datos → tu Pixel.
          El storefront lo usará para el seguimiento de eventos (PageView, ViewContent,
          Purchase, etc.) cuando se conecte a esta base de datos.
        </p>

        {REDES.map((red) => (
          <Field key={red.key} label={red.label}>
            <Input
              type="url"
              value={config[red.key] || ''}
              onChange={(e) => setConfig({ ...config, [red.key]: e.target.value })}
              placeholder={red.placeholder}
            />
          </Field>
        ))}

        {message && <p className="text-xs text-gold-soft mt-2 mb-2">{message}</p>}

        <Button type="submit" className="mt-4" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </Button>
      </form>
    </div>
  );
}
