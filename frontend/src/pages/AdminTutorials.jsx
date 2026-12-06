import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import AdminNav from '../components/AdminNav.jsx';
import Pagination from '../components/Pagination.jsx';
import { formatDate } from '../utils/format.js';

const PAGE_SIZE = 20;

export default function AdminTutorials() {
  const [q, setQ] = useState('');
  const [term, setTerm] = useState(''); // applied search
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const available = Boolean(api.adminListTutorials);

  const load = useCallback(async () => {
    if (!available) return;
    setError('');
    try {
      setResult(await api.adminListTutorials({ q: term, status, page, limit: PAGE_SIZE }));
    } catch (e) { setError(e.message); }
  }, [available, term, status, page]);

  useEffect(() => { load(); }, [load]);

  const act = async (t, action, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusyId(t.id);
    setError('');
    try {
      await action();
      if (result.items.length === 1 && page > 1 && confirmText) setPage(page - 1);
      else await load();
    } catch (e) { setError(e.message); }
    setBusyId(null);
  };

  const search = (e) => { e.preventDefault(); setPage(1); setTerm(q.trim()); };

  if (!available) {
    return (
      <div className="admin">
        <AdminNav />
        <p className="state">Tutorial management needs the real backend (it is not available in demo mode).</p>
      </div>
    );
  }

  return (
    <div className="admin">
      <AdminNav />
      <div className="admin-head">
        <h1>Manage tutorials</h1>
        <Link to="/admin/tutorials/new" className="btn btn-yellow">+ Add tutorial</Link>
      </div>

      <div className="admin-toolbar">
        <form className="admin-search" onSubmit={search} role="search">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, excerpt or content" aria-label="Search tutorials" />
          <button className="btn btn-light">Search</button>
        </form>
        <label className="filter">Show
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="all">All</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
        </label>
      </div>

      {error && <p className="state error">{error}</p>}
      {!result && !error && <p className="state">Loading tutorials…</p>}
      {result && result.items.length === 0 && <p className="state">No tutorials found.</p>}

      {result && result.items.length > 0 && (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Title</th><th>Topic</th><th>Level</th><th>Status</th><th>Updated</th><th></th></tr>
            </thead>
            <tbody>
              {result.items.map((t) => {
                const busy = busyId === t.id;
                return (
                  <tr key={t.id}>
                    <td>
                      <b>{t.title}</b><br />
                      {t.isPublished
                        ? <Link to={`/tutorials/${t.slug}`}><small>/{t.slug}</small></Link>
                        : <small>/{t.slug}</small>}
                    </td>
                    <td>{t.category || '—'}</td>
                    <td>{t.difficulty || '—'}</td>
                    <td>
                      <span className={`badge ${t.isPublished ? 'badge-PAID' : 'badge-PENDING'}`}>
                        {t.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td>{formatDate(t.updatedAt || t.createdAt)}</td>
                    <td className="row-actions">
                      <Link to={`/admin/tutorials/${t.id}/edit`}>Edit</Link>
                      <button className="linkbtn" disabled={busy} onClick={() => act(t, () => api.setTutorialPublished(t.id, !t.isPublished))}>
                        {t.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        className="linkbtn danger"
                        disabled={busy}
                        onClick={() => act(t, () => api.deleteTutorial(t.id), `Delete "${t.title}"? This cannot be undone.`)}
                      >
                        {busy ? 'Working…' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {result && <Pagination {...result.pagination} onPage={setPage} />}
    </div>
  );
}
