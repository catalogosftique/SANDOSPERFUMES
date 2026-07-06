import { useEffect, useState } from 'react';
import { supabase, uploadFile, BUCKETS } from '../../../lib/supabaseClient';
import { Field, Input } from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

export default function BrandingSettings() {
  const [config, setConfig] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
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
      let logo_url = config.logo_url;
      if (logoFile) {
        logo_url = await uploadFile(BUCKETS.BRAND_ASSETS, logoFile, 'logo-');
      }

      const { error } = await supabase
        .from('store_config')
        .update({
          store_name: config.store_name,
          logo_url,
          whatsapp_number: config.whatsapp_number,
          primary_color: config.primary_color,
          bg_color: config.bg_color,
          updated_at: new Date().toISOString(),
        })
        .eq('id', 1);

      if (error) throw error;
      setConfig((c) => ({ ...c, logo_url }));
      setMessage('Cambios guardados. El storefront se actualizará en tiempo real.');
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
      <h1 className="font-serif text-3xl mb-8">Marca de la tienda</h1>

      <form onSubmit={handleSave} className="bg-charcoal border border-line-strong p-8">
        <Field label="Nombre comercial">
          <Input
            value={config.store_name || ''}
            onChange={(e) => setConfig({ ...config, store_name: e.target.value })}
            required
          />
        </Field>

        <Field label="Logo actual">
          {config.logo_url ? (
            <img
              src={config.logo_url}
              alt="Logo actual"
              className="h-16 mb-3 object-contain bg-charcoal-2 p-2"
            />
          ) : (
            <p className="text-xs text-muted mb-3">Aún no hay logo cargado.</p>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setLogoFile(e.target.files[0])}
            className="text-xs text-muted"
          />
        </Field>

        <Field label="WhatsApp de contacto">
          <Input
            value={config.whatsapp_number || ''}
            onChange={(e) => setConfig({ ...config, whatsapp_number: e.target.value })}
            placeholder="+57 300 000 0000"
          />
        </Field>

        <p className="text-xs text-muted mb-4">
          Las redes sociales y el Meta Pixel se configuran ahora en la sección
          "Meta Ads y redes sociales" del menú.
        </p>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Color de acento (dorado)">
            <Input
              type="color"
              value={config.primary_color || '#D4AF37'}
              onChange={(e) => setConfig({ ...config, primary_color: e.target.value })}
              className="h-10 p-1"
            />
          </Field>
          <Field label="Color de fondo">
            <Input
              type="color"
              value={config.bg_color || '#0B0B0C'}
              onChange={(e) => setConfig({ ...config, bg_color: e.target.value })}
              className="h-10 p-1"
            />
          </Field>
        </div>

        {message && <p className="text-xs text-gold-soft mt-2 mb-2">{message}</p>}

        <Button type="submit" className="mt-4" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </Button>
      </form>
    </div>
  );
}
