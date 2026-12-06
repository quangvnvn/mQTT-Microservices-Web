import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { TUTORIAL_TOPICS } from '../utils/format.js';

const EMPTY = {
  title: '', slug: '', excerpt: '', content: '', category: '', difficulty: '', readTime: '10',
  imageUrl: '', videoUrl: '', productId: '', authorName: '', isPublished: false,
};
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

// Create (/admin/tutorials/new) and edit (/admin/tutorials/:id/edit) share this form.
export default function AdminTutorialForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(editing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!api.adminGetTutorial) return undefined; // demo (mock) mode
    let alive = true;
    api.listProducts().then((p) => alive && setProducts(p)).catch(() => {});
    if (editing) {
      api.adminGetTutorial(id)
        .then((t) => alive && setForm({
          title: t.title ?? '',
          slug: t.slug ?? '',
          excerpt: t.excerpt ?? '',
          content: t.content ?? '',
          category: t.category ?? '',
          difficulty: t.difficulty ?? '',
          readTime: String(t.readTime ?? 0),
          imageUrl: t.imageUrl ?? '',
          videoUrl: t.videoUrl ?? '',
          productId: t.productId ?? '',
          authorName: t.authorName ?? '',
          isPublished: Boolean(t.isPublished),
        }))
        .catch((e) => alive && setError(e.message))
        .finally(() => alive && setLoading(false));
    }
    return () => { alive = false; };
  }, [id, editing]);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (editing) await api.updateTutorial(id, form);
      else await api.createTutorial(form);
      navigate('/admin/tutorials', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  if (!api.adminGetTutorial) return <p className="state">Tutorial management needs the real backend (it is not available in demo mode).</p>;
  if (loading) return <p className="state">Loading…</p>;

  return (
    <form className="panel admin-form" onSubmit={submit}>
      <p className="crumbs"><Link to="/admin/tutorials">Manage tutorials</Link> › {editing ? 'Edit' : 'New'}</p>
      <h1>{editing ? 'Edit tutorial' : 'Add tutorial'}</h1>
      {error && <p className="state error">{error}</p>}

      <label className="field">Title
        <input value={form.title} onChange={set('title')} required maxLength={180} />
      </label>
      <label className="field">URL slug <small>(optional, made from the title when empty)</small>
        <input value={form.slug} onChange={set('slug')} maxLength={220} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Lower-case letters, numbers and single dashes" placeholder="esp32-blink-led" />
      </label>

      <div className="field-row">
        <label className="field">Topic
          <input value={form.category} onChange={set('category')} list="tutorial-topics" maxLength={100} placeholder="ESP32" />
          <datalist id="tutorial-topics">
            {TUTORIAL_TOPICS.map((t) => <option key={t} value={t} />)}
          </datalist>
        </label>
        <label className="field">Level
          <select value={form.difficulty} onChange={set('difficulty')}>
            <option value="">Not set</option>
            {LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
      </div>

      <div className="field-row">
        <label className="field">Read time (minutes)
          <input type="number" min="0" max="180" step="1" value={form.readTime} onChange={set('readTime')} />
        </label>
        <label className="field">Author <small>(optional)</small>
          <input value={form.authorName} onChange={set('authorName')} maxLength={120} />
        </label>
      </div>

      <label className="field">Related product <small>(optional)</small>
        <select value={form.productId} onChange={set('productId')}>
          <option value="">None</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>

      <label className="field">Short summary <small>(optional)</small>
        <textarea rows={3} value={form.excerpt} onChange={set('excerpt')} maxLength={1200} />
      </label>

      <label className="field">Content
        <textarea rows={14} value={form.content} onChange={set('content')} required maxLength={200000} />
      </label>

      <div className="field-row">
        <label className="field">Cover image URL <small>(optional)</small>
          <input type="url" value={form.imageUrl} onChange={set('imageUrl')} maxLength={2048} placeholder="https://…" />
        </label>
        <label className="field">Video URL <small>(optional, e.g. YouTube)</small>
          <input type="url" value={form.videoUrl} onChange={set('videoUrl')} maxLength={2048} placeholder="https://www.youtube.com/watch?v=…" />
        </label>
      </div>

      <label className="check">
        <input type="checkbox" checked={form.isPublished} onChange={set('isPublished')} />
        Published (visible on the Tutorials page). Leave unticked to save as a draft.
      </label>

      <div className="form-actions">
        <button className="btn btn-yellow" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create tutorial'}</button>
        <Link to="/admin/tutorials" className="btn btn-light">Cancel</Link>
      </div>
    </form>
  );
}
