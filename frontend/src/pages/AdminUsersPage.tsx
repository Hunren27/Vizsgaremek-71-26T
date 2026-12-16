import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import type { User, UserRole } from '../models/User';
import { PATHS } from '../router/paths';
import { getStoredOrders } from '../utils/orderStorage';

const USERS_STORAGE_KEY = 'webshop_admin_users_v1';

// Alapértelmezett teszt felhasználók induláshoz
const DEFAULT_USERS: User[] = [
  { id: 1, name: 'Teszt Admin', email: 'admin@webshop.hu', role: 'ADMIN' },
  { id: 2, name: 'Teszt Vásárló', email: 'vasarlo@webshop.hu', role: 'CUSTOMER' },
];

function loadUsers(): User[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return DEFAULT_USERS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as User[]) : DEFAULT_USERS;
  } catch {
    return DEFAULT_USERS;
  }
}

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>(loadUsers);
  const [orders] = useState(() => getStoredOrders());

  // Új felhasználó űrlap állapotai
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('CUSTOMER');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'danger'; text: string } | null>(
    null
  );

  function saveUsers(nextUsers: User[]) {
    setUsers(nextUsers);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextUsers));
  }

  // Új felhasználó létrehozása
  function handleCreateUser(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 3 || !trimmedEmail.includes('@')) {
      setFeedback({ type: 'danger', text: 'Adj meg érvényes nevet és e-mail címet!' });
      return;
    }

    if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
      setFeedback({ type: 'danger', text: 'Ezzel az e-mail címmel már létezik felhasználó.' });
      return;
    }

    const nextId = users.reduce((max, u) => Math.max(max, u.id), 0) + 1;
    const newUser: User = {
      id: nextId,
      name: trimmedName,
      email: trimmedEmail,
      role,
      createdAt: new Date().toISOString(),
    };

    saveUsers([...users, newUser]);
    setName('');
    setEmail('');
    setRole('CUSTOMER');
    setFeedback({ type: 'success', text: `Felhasználó létrehozva: ${newUser.name}` });
  }

  // Ellenőrzi, hogy a felhasználónak van-e már rendelése
  function hasExistingOrders(targetUser: User): boolean {
    return orders.some(
      (order) =>
        order.userId === targetUser.id ||
        order.customerEmail.toLowerCase() === targetUser.email.toLowerCase()
    );
  }

  // Felhasználó törlése megerősítéssel (ha nincs rendelése)
  function handleDeleteUser(targetUser: User) {
    setFeedback(null);

    if (currentUser?.id === targetUser.id) {
      setFeedback({ type: 'danger', text: 'A saját belépett fiókodat nem törölheted.' });
      return;
    }

    if (hasExistingOrders(targetUser)) {
      setFeedback({
        type: 'danger',
        text: `A felhasználó (${targetUser.name}) nem törölhető, mert már van rögzített rendelése.`,
      });
      return;
    }

    if (!window.confirm(`Biztosan törlöd ezt a felhasználót: ${targetUser.name} (${targetUser.email})?`)) {
      return;
    }

    saveUsers(users.filter((u) => u.id !== targetUser.id));
    setFeedback({ type: 'success', text: `Felhasználó törölve: ${targetUser.name}` });
  }

  return (
    <div className="container">
      {/* Admin almenü és cím */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-2 border-bottom gap-2">
        <div>
          <h1 className="h2 fw-bold mb-1">Admin – Felhasználók kezelése</h1>
          <p className="text-muted small mb-0">Fiókok létrehozása és jogosultságok kezelése</p>
        </div>

        <div className="d-flex gap-2">
          <Link to={PATHS.adminProducts} className="btn btn-outline-dark btn-sm rounded-0">
            Termékek
          </Link>
          <Link to={PATHS.adminOrders} className="btn btn-outline-dark btn-sm rounded-0">
            Rendelések
          </Link>
          <Link to={PATHS.adminUsers} className="btn btn-dark btn-sm rounded-0">
            Felhasználók
          </Link>
        </div>
      </div>

      {feedback && (
        <div className={`alert alert-${feedback.type} rounded-0 small py-2`} role="alert">
          {feedback.text}
        </div>
      )}

      {/* Új felhasználó létrehozása űrlap */}
      <form onSubmit={handleCreateUser} className="bg-light border p-3 p-md-4 mb-4">
        <h2 className="h6 fw-bold text-uppercase mb-3">Új felhasználó létrehozása</h2>
        <div className="row g-3 align-items-end">
          <div className="col-md-4">
            <label htmlFor="admin-user-name" className="form-label small fw-semibold">
              Teljes név
            </label>
            <input
              id="admin-user-name"
              type="text"
              required
              className="form-control form-control-sm rounded-0"
              placeholder="pl. Kiss Anna"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="col-md-4">
            <label htmlFor="admin-user-email" className="form-label small fw-semibold">
              E-mail cím
            </label>
            <input
              id="admin-user-email"
              type="email"
              required
              className="form-control form-control-sm rounded-0"
              placeholder="anna@pelda.hu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="col-md-2">
            <label htmlFor="admin-user-role" className="form-label small fw-semibold">
              Szerepkör
            </label>
            <select
              id="admin-user-role"
              className="form-select form-select-sm rounded-0"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            >
              <option value="CUSTOMER">Vásárló (CUSTOMER)</option>
              <option value="ADMIN">Admin (ADMIN)</option>
            </select>
          </div>

          <div className="col-md-2">
            <button type="submit" className="btn btn-dark btn-sm rounded-0 w-100">
              Létrehozás
            </button>
          </div>
        </div>
      </form>

      {/* Felhasználók táblázata */}
      <div className="table-responsive border">
        <table className="table table-hover align-middle mb-0 small">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Név</th>
              <th>E-mail cím</th>
              <th>Szerepkör</th>
              <th>Rendelések</th>
              <th className="text-end">Művelet</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const userHasOrders = hasExistingOrders(u);
              const isSelf = currentUser?.id === u.id;

              return (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td className="fw-semibold">{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span
                      className={`badge rounded-0 ${
                        u.role === 'ADMIN' ? 'bg-dark' : 'bg-secondary'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td>
                    {userHasOrders ? (
                      <span className="text-muted">Van rendelése</span>
                    ) : (
                      <span className="text-muted">Nincs rendelése</span>
                    )}
                  </td>
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm rounded-0"
                      disabled={isSelf || userHasOrders}
                      title={
                        isSelf
                          ? 'Saját fiók nem törölhető'
                          : userHasOrders
                            ? 'Meglévő rendelés miatt nem törölhető'
                            : 'Felhasználó törlése'
                      }
                      onClick={() => handleDeleteUser(u)}
                    >
                      Törlés
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
