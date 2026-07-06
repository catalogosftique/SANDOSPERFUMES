import { useEffect, useState } from 'react';
import { supabase, uploadFile, BUCKETS } from '../../../lib/supabaseClient';
import { Field, Input, Select, Toggle } from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';

const emptySlide = {
  id: null,
  image_url: '',
  title: '',
  subtitle: '',
  product_id: '',
  is_active: true,
  sort_order: 0,
};

export default function BannerManager() {
  const [slides, setSlides] = useState([]);
  const [products, setProducts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptySlide);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSlides();
    loadProducts();
  }, []);

  async function loadSlides() {
    const { data } = await supabase
      .from('banner_slides')
      .select('*, products(name)')
      .order('sort_order', { ascending: true });
    setSlides(data || []);
  }

  async function loadProducts() {
    const { data } = await supabase.from('products').select('id, name').eq('is_active', true);
    setProducts(data || []);
  }

  function openCreate() {
    setForm(emptySlide);
    setImageFile(null);
    setModalOpen(true);
  }

  function openEdit(slide) {
    setForm({ ...slide, product_id: slide.product_id || '' });
    setImageFile(null);
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      let image_url = form.image_url;
      if (imageFile) {
        image_url = await uploadFile(BUCKETS.BANNER_IMAGES, imageFile, 'banner-');
      }

      const payload = {
        image_url,
        title: form.title,
        subtitle: form.subtitle,
        product_id: form.product_id || null,
        is_active: form.is_active,
        sort_order: Number(form.sort_order) || 0,
      };

      if (form.id) {
        await supabase.from('banner_slides').update(payload).eq('id', form.id);
      } else {
        if (!image_url) throw new Error('Debes subir una imagen para el banner.');
        await supabase.from('banner_slides').insert([payload]);
      }

      setModalOpen(false);
      loadSlides();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar este slide del cintillo?')) return;
    await supabase.from('banner_slides').delete().eq('id', id);
    loadSlides();
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="eyebrow mb-2">CMS</div>
          <h1 className="font-serif text-3xl">Cintillo principal (Hero Slider)</h1>
        </div>
        <Button onClick={openCreate}>+ Añadir slide</Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {slides.map((s) => (
          <div key={s.id} className="border border-line-strong bg-charcoal">
            <div className="h-32 bg-charcoal-2 overflow-hidden">
              {s.image_url && (
                <img src={s.image_url} alt={s.title} className="w-full h-full object-cover" />
              )}
            </div>
            <div className="p-4">
              <p className="font-serif text-lg mb-1">{s.title || 'Sin título'}</p>
              <p className="text-xs text-muted mb-3">
                Producto vinculado: {s.products?.name || '—'} · Orden {s.sort_order} ·{' '}
                {s.is_active ? 'Activo' : 'Inactivo'}
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => openEdit(s)}
                  className="text-[11px] uppercase tracking-wide text-gold-soft hover:text-gold"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="text-[11px] uppercase tracking-wide text-red-400 hover:text-red-300"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        ))}
        {slides.length === 0 && (
          <p className="text-sm text-muted col-span-2">Aún no hay slides configurados.</p>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Editar slide' : 'Nuevo slide'}
      >
        <form onSubmit={handleSave}>
          <Field label="Imagen del banner">
            {form.image_url && !imageFile && (
              <img src={form.image_url} className="h-24 mb-2 object-cover" />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
              className="text-xs text-muted"
            />
          </Field>
          <Field label="Título">
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </Field>
          <Field label="Subtítulo">
            <Input
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            />
          </Field>
          <Field label="Producto al hacer clic">
            <Select
              value={form.product_id}
              onChange={(e) => setForm({ ...form, product_id: e.target.value })}
            >
              <option value="">— Ninguno —</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Orden de aparición">
            <Input
              type="number"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
            />
          </Field>
          <div className="mb-4">
            <Toggle
              checked={form.is_active}
              onChange={(v) => setForm({ ...form, is_active: v })}
              label="Slide activo en el storefront"
            />
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar slide'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
