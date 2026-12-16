import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { useAuth } from '../context/AuthContext';
import { PATHS } from '../router/paths';

export function LoginPage() {
  const { login, register, loginAsDemo } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<unknown>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (mode === 'login') {
        await login({ email, password });
      } else {
        await register({ name, email, password });
      }
      navigate(PATHS.shop);
    } catch (err) {
      setError(err);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDemoLogin(role: 'CUSTOMER' | 'ADMIN') {
    loginAsDemo(role);
    navigate(role === 'ADMIN' ? PATHS.adminProducts : PATHS.shop);
  }

  return (
    <div className="container py-4">
      <div className="mx-auto border bg-white p-4 p-md-5 shadow-sm" style={{ maxWidth: '460px' }}>
        {/* Fülváltó: Bejelentkezés / Regisztráció */}
        <div className="d-flex border-bottom mb-4">
          <button
            type="button"
            className={`btn rounded-0 flex-grow-1 pb-2 fw-semibold ${
              mode === 'login' ? 'border-bottom border-dark border-2 text-dark' : 'text-muted'
            }`}
            onClick={() => {
              setMode('login');
              setError(null);
            }}
          >
            Bejelentkezés
          </button>
          <button
            type="button"
            className={`btn rounded-0 flex-grow-1 pb-2 fw-semibold ${
              mode === 'register' ? 'border-bottom border-dark border-2 text-dark' : 'text-muted'
            }`}
            onClick={() => {
              setMode('register');
              setError(null);
            }}
          >
            Regisztráció
          </button>
        </div>

        {error !== null && <ErrorAlert error={error} />}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="mb-3">
              <label htmlFor="auth-name" className="form-label small fw-semibold">
                Teljes név
              </label>
              <input
                id="auth-name"
                type="text"
                required
                className="form-control rounded-0"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className="mb-3">
            <label htmlFor="auth-email" className="form-label small fw-semibold">
              E-mail cím
            </label>
            <input
              id="auth-email"
              type="email"
              required
              className="form-control rounded-0"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label htmlFor="auth-password" className="form-label small fw-semibold">
              Jelszó
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              className="form-control rounded-0"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-dark rounded-0 w-100 py-2 fw-semibold"
          >
            {isSubmitting
              ? 'Folyamatban...'
              : mode === 'login'
                ? 'Belépés'
                : 'Fiók létrehozása'}
          </button>
        </form>

        {/* Fejlesztői gyors belépés (amíg a backend auth végpont készül) */}
        <div className="mt-4 pt-3 border-top">
          <p className="text-muted small text-center mb-2">
            Fejlesztői teszt belépés (backend nélkül is működik):
          </p>
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-outline-dark btn-sm rounded-0 flex-grow-1"
              onClick={() => handleDemoLogin('CUSTOMER')}
            >
              Vásárlóként
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm rounded-0 flex-grow-1"
              onClick={() => handleDemoLogin('ADMIN')}
            >
              Adminként
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
