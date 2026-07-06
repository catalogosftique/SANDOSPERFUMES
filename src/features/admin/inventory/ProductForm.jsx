import { useState } from 'react';
import { supabase, uploadFile, BUCKETS } from '../../../lib/supabaseClient';
import { Field, Input, Textarea, Select, Toggle } from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';

const FAMILIES = ['Cítrico', 'Floral', 'Amaderado', 'Oriental', 'Fougère', 'Acuático'];

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export default function ProductForm({ product, onClose, onSaved }) {
  const isEditing = Boolean(product?.id);
  const [form, setForm] = useState(
    product || {
      name: '',
      brand: '',
      description: '',
      short_description: '',
      ml: 100,
      olfactory_family: [],
      base_price: '',
      gender: 'unisex',
      is_active: true,
      is_featured: false,
      main_image_url: '',
    }
  );
  const [notes, setNotes] = useState(
    product?.olfactory_notes || { salida: '', corazon: '', fondo: '' }
  );
  const [mainImageFile, setMainImageFile] = useState(null);
  const [imageMode, setImageMode] = useState('upload'); // 'upload' | 'url'
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function toggleFamily(fam) {
    setForm((f) => ({
      ...f,
      olfactory_family: f.olfactory_family.includes(fam)
        ? f.olfactory_family.filter((x) => x !== fam)
        : [...f.olfactory_family, fam],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      let main_image_url = form.main_image_url;
      if (mainImageFile) {
        main_image_url = await uploadFile(BUCKETS.PRODUCT_IMAGES, mainImageFile, 'product-');
      }

      const payload = {
        name: form.name,
        brand: form.brand,
        slug: form.slug || slugify(form.name),
        description: form.description,
        short_description: form.short_description,
        ml: Number(form.ml) || null,
        olfactory_family: form.olfactory_family,
        olfactory_notes: notes,
        base_price: Number(form.base_price),
        gender: form.gender,
        is_active: form.is_active,
        is_featured: form.is_featured,
        main_image_url,
        updated_at: new Date().toISOString(),
      };

      if (isEditing) {
        const { error } = await supabase.from('products').update(payload).eq('id', product.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('products').insert([payload]);
        if (error) throw error;
      }

      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={isEditing ? 'Editar producto' : 'Nuevo producto'} maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Nombre del perfume">
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </Field>
          <Field label="Marca">
            <Input
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              required
            />
          </Field>
        </div>

        <Field label="Descripción corta (para tarjeta de catálogo)">
          <Input
            value={form.short_description || ''}
            onChange={(e) => setForm({ ...form, short_description: e.target.value })}
          />
        </Field>

        <Field label="Descripción completa">
          <Textarea
            rows={3}
            value={form.description || ''}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </Field>

        <div className="grid grid-cols-3 gap-4">
          <Field label="Mililitros">
            <Input
              type="number"
              value={form.ml}
              onChange={(e) => setForm({ ...form, ml: e.target.value })}
            />
          </Field>
          <Field label="Precio base">
            <Input
              type="number"
              value={form.base_price}
              onChange={(e) => setForm({ ...form, base_price: e.target.value })}
              required
            />
          </Field>
          <Field label="Género">
            <Select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option value="unisex">Unisex</option>
              <option value="masculino">Masculino</option>
              <option value="femenino">Femenino</option>
            </Select>
          </Field>
        </div>

        <Field label="Familias olfativas">
          <div className="flex flex-wrap gap-2">
            {FAMILIES.map((fam) => (
              <button
                type="button"
                key={fam}
                onClick={() => toggleFamily(fam)}
                className={`text-[11px] uppercase tracking-wide px-3 py-1.5 border ${
                  form.olfactory_family.includes(fam)
                    ? 'bg-gold text-graphite border-gold'
                    : 'border-line-strong text-muted'
                }`}
              >
                {fam}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Pirámide olfativa">
          <div className="grid grid-cols-3 gap-3">
            <Input
              placeholder="Notas de salida"
              value={notes.salida}
              onChange={(e) => setNotes({ ...notes, salida: e.target.value })}
            />
            <Input
              placeholder="Notas de corazón"
              value={notes.corazon}
              onChange={(e) => setNotes({ ...notes, corazon: e.target.value })}
            />
            <Input
              placeholder="Notas de fondo"
              value={notes.fondo}
              onChange={(e) => setNotes({ ...notes, fondo: e.target.value })}
            />
          </div>
        </Field>

        <Field label="Imagen principal">
          {form.main_image_url && !mainImageFile && (
            <img src={form.main_image_url} className="h-20 mb-2 object-cover" />
          )}
          <div className="flex gap-2 mb-2">
            <button
              type="button"
              onClick={() => setImageMode('upload')}
              className={`text-[11px] uppercase tracking-wide px-3 py-1.5 border ${
                imageMode === 'upload' ? 'bg-gold text-graphite border-gold' : 'border-line-strong text-muted'
              }`}
            >
              Examinar archivo
            </button>
            <button
              type="button"
              onClick={() => setImageMode('url')}
              className={`text-[11px] uppercase tracking-wide px-3 py-1.5 border ${
                imageMode === 'url' ? 'bg-gold text-graphite border-gold' : 'border-line-strong text-muted'
              }`}
            >
              Pegar link (URL)
            </button>
          </div>

          {imageMode === 'upload' ? (
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setMainImageFile(e.target.files[0])}
              className="text-xs text-muted"
            />
          ) : (
            <Input
              placeholder="https://ejemplo.com/imagen-perfume.jpg"
              value={form.main_image_url || ''}
              onChange={(e) => setForm({ ...form, main_image_url: e.target.value })}
            />
          )}
        </Field>

        <div className="flex gap-8 mb-4">
          <Toggle
            checked={form.is_active}
            onChange={(v) => setForm({ ...form, is_active: v })}
            label="Visible en la tienda"
          />
          <Toggle
            checked={form.is_featured}
            onChange={(v) => setForm({ ...form, is_featured: v })}
            label="Destacado"
          />
        </div>

        {error && <p className="text-red-400 text-xs mb-3">{error}</p>}

        <Button type="submit" className="w-full" disabled={saving}>
          {saving ? 'Guardando…' : isEditing ? 'Actualizar producto' : 'Crear producto'}
        </Button>
      </form>
    </Modal>
  );
}
