import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { customerService } from '../api';
import { HttpError } from '../api/http/HttpError';
import { ErrorAlert } from '../components/common/ErrorAlert';
import type { Customer } from '../models/User';
import { PATHS } from '../router/paths';

export function AdminUsersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<number | 'create' | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [error, setError] = useState<unknown>(null);
  const [message, setMessage] = useState('');
  const busy = loading || pending !== null;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    customerService.list()
      .then((rows) => { if (active) setCustomers(rows); })
      .catch((err) => { if (active) setLoadError(err); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [refresh]);

  function reload() {
    setError(null);
    setMessage('');
    setRefresh((value) => value + 1);
  }

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const fields = new FormData(form);
    setPending('create');
    setError(null);
    setMessage('');
    try {
      const customer = await customerService.create({
        name: String(fields.get('name')),
        email: String(fields.get('email')),
        password: String(fields.get('password')),
      });
      form.reset();
      setCustomers((rows) => [customer, ...rows]);
      setMessage(`Vásárlói fiók létrehozva: ${customer.name}`);
    } catch (err) {
      setError(err instanceof HttpError && err.code === 'CONFLICT'
        ? new HttpError(409, 'EMAIL_IN_USE', err.message) : err);
    } finally {
      setPending(null);
    }
  }

  async function handleDelete(customer: Customer) {
    if (busy || customer.orderCount > 0) return;
    if (!window.confirm(`Biztosan törlöd ${customer.name} (${customer.email}) fiókját és kosarát?`)) return;
    setPending(customer.id);
    setError(null);
    setMessage('');
    try {
      await customerService.remove(customer.id);
      setCustomers((rows) => rows.filter((row) => row.id !== customer.id));
      setMessage(`Vásárlói fiók törölve: ${customer.name}`);
    } catch (err) {
      setError(err);
      // Another admin may have deleted the customer, or checkout may have just completed.
      if (err instanceof HttpError && [404, 409].includes(err.status)) setRefresh((value) => value + 1);
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="container">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-2 border-bottom gap-2">
        <div>
          <h1 className="h2 fw-bold mb-1">Admin – Felhasználók kezelése</h1>
          <p className="text-muted small mb-0">Vásárlói fiókok létrehozása és törlése</p>
        </div>
        <div className="d-flex gap-2">
          <Link to={PATHS.adminProducts} className="btn btn-outline-dark btn-sm rounded-0">Termékek</Link>
          <Link to={PATHS.adminOrders} className="btn btn-outline-dark btn-sm rounded-0">Rendelések</Link>
          <Link to={PATHS.adminUsers} className="btn btn-dark btn-sm rounded-0">Felhasználók</Link>
        </div>
      </div>

      <form onSubmit={handleCreate} className="bg-light border p-3 p-md-4 mb-4">
        <h2 className="h6 fw-bold text-uppercase mb-3">Új vásárló létrehozása</h2>
        <fieldset className="row g-3 align-items-end" disabled={busy || loadError !== null}>
          <div className="col-md-3">
            <label htmlFor="admin-user-name" className="form-label small fw-semibold">Teljes név</label>
            <input id="admin-user-name" name="name" required maxLength={200} pattern=".*\S.*"
              className="form-control form-control-sm rounded-0" placeholder="pl. Kiss Anna" />
          </div>
          <div className="col-md-4">
            <label htmlFor="admin-user-email" className="form-label small fw-semibold">E-mail cím</label>
            <input id="admin-user-email" name="email" type="email" required maxLength={254}
              className="form-control form-control-sm rounded-0" placeholder="anna@pelda.hu" />
          </div>
          <div className="col-md-3">
            <label htmlFor="admin-user-password" className="form-label small fw-semibold">Jelszó</label>
            <input id="admin-user-password" name="password" type="password" autoComplete="new-password"
              required minLength={8} className="form-control form-control-sm rounded-0"
              placeholder="Min. 8 karakter, max. 72 bájt" />
          </div>
          <div className="col-md-2">
            <button type="submit" className="btn btn-dark btn-sm rounded-0 w-100">
              {pending === 'create' ? 'Mentés…' : 'Létrehozás'}
            </button>
          </div>
        </fieldset>
      </form>

      {message && <div className="alert alert-success" role="status">{message}</div>}
      {error !== null && <ErrorAlert error={error} />}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h5 mb-0">Vásárlók ({customers.length})</h2>
        <button type="button" className="btn btn-outline-dark btn-sm rounded-0" disabled={busy} onClick={reload}>
          Frissítés
        </button>
      </div>
      {loading ? <p role="status">Betöltés…</p> : loadError !== null ? (
        <ErrorAlert error={loadError} onRetry={reload} />
      ) : customers.length === 0 ? <p>Még nincs vásárlói fiók.</p> : (
        <div className="table-responsive border">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Név</th>
                <th>E-mail cím</th>
                <th>Rendelések</th>
                <th className="text-end">Művelet</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.id}</td>
                  <td className="fw-semibold">{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.orderCount}</td>
                  <td className="text-end">
                    {customer.orderCount > 0 ? (
                      <span className="text-muted">Meglévő rendelés miatt nem törölhető</span>
                    ) : (
                      <button type="button" className="btn btn-outline-danger btn-sm rounded-0"
                        disabled={busy} onClick={() => handleDelete(customer)}>
                        {pending === customer.id ? 'Törlés…' : 'Törlés'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
