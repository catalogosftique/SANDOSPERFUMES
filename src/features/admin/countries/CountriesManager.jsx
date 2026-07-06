import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Field, Input } from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';
import Badge from '../../../components/ui/Badge';

const emptyCountry = {
  name: '',
  iso_code: '',
  flag_emoji: '',
  currency_code: '',
  currency_symbol: '$',
  is_active: true,
  sort_order: 0,
};

export default function CountriesManager() {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyCountry);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadCountries();
  }, []);

  async function loadCountries() {
    setLoading(true);
    const { data } = await supabase
      .from('countries')
      .select('*')
      .order('sort_order', { ascending: true });
    setCountries(data || []);
    setLoading(false);
  }

  async function toggleActive(country) {
    await supabase
      .from('countries')
      .update({ is_active: !country.is_active })
      .eq('id', country.id);
    loadCountries();
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from('countries').insert([form]);
    setSaving(false);
    if (!error) {
      setModalOpen(false);
      setForm(emptyCountry);
      loadCountries();
    }
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar este país? Esto puede afectar el inventario asociado.')) return;
    await supabase.from('countries').delete().eq('id', id);
    loadCountries();
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="eyebrow mb-2">CMS</div>
          <h1 className="font-serif text-3xl">Presencia internacional</h1>
        </div>
        <Button onClick={() => setModalOpen(true)}>+ Añadir país</Button>
      </div>

      {loading ? (
        <p className="text-muted text-sm">Cargando…</p>
      ) : (
        <div className="border border-line-strong divide-y divide-line">
          {countries.map((c) => (
            <div key={c.id} className="flex items-center justify-between p-5">
              <div className="flex items-center gap-4">
                <span className="text-2xl">{c.flag_emoji}</span>
                <div>
                  <p className="text-sm">{c.name}</p>
                  <p className="text-xs text-muted">
                    {c.iso_code} · {c.currency_code} ({c.currency_symbol})
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Badge tone={c.is_active ? 'success' : 'neutral'}>
                  {c.is_active ? 'Activo' : 'Inactivo'}
                </Badge>
                <button
                  onClick={() => toggleActive(c)}
                  className="text-[11px] uppercase tracking-wide text-gold-soft hover:text-gold"
                >
                  {c.is_active ? 'Desactivar' : 'Activar'}
                </button>
                <button
                  onClick={() => handleDelete(c.id)}
                  className="text-[11px] uppercase tracking-wide text-red-400 hover:text-red-300"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
          {countries.length === 0 && (
            <p className="p-5 text-sm text-muted">Aún no hay países registrados.</p>
          )}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nuevo país">
        <form onSubmit={handleCreate}>
          <Field label="Nombre del país">
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Colombia"
              required
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Código ISO">
              <Input
                value={form.iso_code}
                onChange={(e) => setForm({ ...form, iso_code: e.target.value.toUpperCase() })}
                placeholder="CO"
                required
              />
            </Field>
            <Field label="Emoji bandera">
              <Input
                value={form.flag_emoji}
                onChange={(e) => setForm({ ...form, flag_emoji: e.target.value })}
                placeholder="🇨🇴"
                required
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Código de moneda">
              <Input
                value={form.currency_code}
                onChange={(e) => setForm({ ...form, currency_code: e.target.value.toUpperCase() })}
                placeholder="COP"
                required
              />
            </Field>
            <Field label="Símbolo">
              <Input
                value={form.currency_symbol}
                onChange={(e) => setForm({ ...form, currency_symbol: e.target.value })}
                placeholder="$"
                required
              />
            </Field>
          </div>
          <Button type="submit" className="w-full mt-2" disabled={saving}>
            {saving ? 'Guardando…' : 'Crear país'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
