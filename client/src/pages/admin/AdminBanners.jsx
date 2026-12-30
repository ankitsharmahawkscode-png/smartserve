import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import useAction from '../../hooks/useAction.js';

const empty = { title: '', image: '', link: '' };

export default function AdminBanners() {
  const [items, setItems] = useState([]);
  const [f, setF] = useState(empty);
  const { busy, error, run } = useAction();

  const load = () => run(async () => setItems((await api.get('/banners/all')).data.items));
  useEffect(() => { load(); }, []);

  const change = async (action) => {
    await run(action);
    load();
  };

  const add = async (e) => {
    e.preventDefault();
    if (await run(async () => { await api.post('/banners', f); return true; })) {
      setF(empty);
      load();
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-extrabold mb-4">Banners</h1>
      {error && <p role="alert" className="text-red-700 mb-3">{error}</p>}

      <form onSubmit={add} className="flex flex-col gap-3 mb-6">
        {Object.keys(empty).map((k) => (
          <input key={k} required placeholder={k} value={f[k]}
            onChange={(e) => setF({ ...f, [k]: e.target.value })}
            className="border rounded-lg px-3 py-2" />
        ))}
        <button disabled={busy} className="rounded-full bg-brand text-white py-2">Add banner</button>
      </form>

      {items.map((b) => (
        <div key={b._id} className="flex items-center gap-3 border-b py-3">
          <img src={b.image} alt="" className="w-20 rounded" />
          <span className="flex-1">{b.title}</span>
          <button onClick={() => change(() => api.patch(`/banners/${b._id}`, { active: !b.active }))}>
            {b.active ? 'Hide' : 'Show'}
          </button>
          <button onClick={() => change(() => api.delete(`/banners/${b._id}`))}>Delete</button>
        </div>
      ))}
    </div>
  );
}