import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils/format.js';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user.name ?? '',
    phone: user.phone ?? '',
    avatarUrl: user.avatarUrl ?? '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const set = (field) => (e) => { setForm({ ...form, [field]: e.target.value }); setSaved(false); };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await updateProfile(form);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  return (
    <div className="account">
      <h1>Your account</h1>

      <div className="account-grid">
        <section className="panel">
          <div className="account-summary">
            {user.avatarUrl
              ? <img src={user.avatarUrl} alt="" className="avatar" />
              : <span className="avatar avatar-empty" aria-hidden="true">{(user.name || user.email || '?').charAt(0).toUpperCase()}</span>}
            <div>
              <b>{user.name || 'No name yet'}</b>
              <p>{user.email}</p>
              {user.role === 'admin' && <span className="badge">Administrator</span>}
            </div>
          </div>
          {user.createdAt && <p className="hint">Member since {formatDate(user.createdAt)}</p>}
          <hr />
          <p><Link to="/orders">Your orders</Link></p>
          {user.role === 'admin' && <p><Link to="/admin/products">Admin dashboard</Link></p>}
        </section>

        <form className="panel" onSubmit={submit}>
          <h2>Edit profile</h2>
          {error && <p className="state error">{error}</p>}
          {saved && <p className="state success">Your profile was saved.</p>}

          <label className="field">Full name
            <input value={form.name} onChange={set('name')} required maxLength={120} autoComplete="name" />
          </label>
          <label className="field">Email
            <input value={user.email ?? ''} disabled />
            <small>Email cannot be changed.</small>
          </label>
          <label className="field">Phone <small>(optional)</small>
            <input type="tel" value={form.phone} onChange={set('phone')} maxLength={30} autoComplete="tel" placeholder="0901234567" />
          </label>
          <label className="field">Avatar image URL <small>(optional)</small>
            <input type="url" value={form.avatarUrl} onChange={set('avatarUrl')} maxLength={2048} placeholder="https://…" />
          </label>

          <div className="form-actions">
            <button className="btn btn-yellow" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
