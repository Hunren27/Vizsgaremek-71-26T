import { useState } from 'react';
import type { FormEvent } from 'react';
import { HttpError } from '../../api/http/HttpError';
import { API_BASE_URL } from '../../config';
import { actions, bodyExample, resources, sendCrudRequest } from './crudTestApi';
import type { Action } from './crudTestApi';
import { ProductImageTest } from './ProductImageTest';

interface Feedback {
  title: string;
  details?: string;
  failed?: boolean;
}

export default function CrudTestPage() {
  const [resource, setResource] = useState(resources[0]);
  const [action, setAction] = useState<Action>('list');
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [body, setBody] = useState('');
  const [token, setToken] = useState('');
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const { method, item, body: hasBody } = actions[action];
  const suffix = item ? resource.keys.map((key) => keys[key] ? encodeURIComponent(keys[key]) : `:${key}`).join('/') : '';
  const path = suffix ? `${resource.path}/${suffix}` : resource.path;

  function chooseResource(path: string) {
    const next = resources.find((option) => option.path === path);
    if (next) {
      setResource(next);
      setKeys({});
      setBody(bodyExample(next, action));
      setFeedback(null);
    }
  }

  function chooseAction(next: Action) {
    setAction(next);
    setBody(bodyExample(resource, next));
    setFeedback(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (method === 'DELETE' && !window.confirm(`Biztosan törlöd ezt a rekordot: ${path}?`)) {
      return;
    }
    setPending(true);
    setFeedback(null);
    try {
      const payload: unknown = hasBody ? JSON.parse(body) : undefined;
      const result = await sendCrudRequest(action, path, resource.requiresToken ? token.trim() : '', payload);
      setFeedback({
        title: method === 'DELETE' ? '204 – A rekord törölve.' : 'Sikeres válasz',
        details: result === undefined ? undefined : JSON.stringify(result, null, 2),
      });
    } catch (error) {
      if (error instanceof HttpError) {
        const status = error.status ? `HTTP ${error.status}` : 'Hálózati hiba';
        setFeedback({
          title: `${status} · ${error.code}`,
          details: [error.message, ...error.details.map(({ field, message }) => `${field}: ${message}`)].join('\n'),
          failed: true,
        });
      } else {
        const title = error instanceof SyntaxError ? 'A kérés törzse nem érvényes JSON.' : 'Váratlan hiba történt.';
        setFeedback({ title, failed: true });
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="container py-4">
      <h1 className="h3">CRUD tesztoldal</h1>
      <p className="text-body-secondary mb-4">Fejlesztői eszköz. A módosítások és törlések az aktuális adatbázist érintik.</p>
      <div className="row g-4">
        <form className="col-lg-5" autoComplete="off" onSubmit={submit}>
          <fieldset disabled={pending}>
            <legend className="h5">Kérés</legend>
            <label htmlFor="crud-resource" className="form-label">Tábla</label>
            <select id="crud-resource" className="form-select mb-3" value={resource.path}
              onChange={(event) => chooseResource(event.target.value)}>
              {resources.map((option) => <option key={option.path} value={option.path}>{option.label}</option>)}
            </select>
            <label htmlFor="crud-action" className="form-label">Művelet</label>
            <select id="crud-action" className="form-select mb-3" value={action}
              onChange={(event) => chooseAction(event.target.value as Action)}>
              {Object.entries(actions).map(([key, option]) => <option key={key} value={key}>{option.label}</option>)}
            </select>
            {item && resource.keys.map((key) => (
              <div key={key} className="mb-3">
                <label htmlFor={`crud-key-${key}`} className="form-label">{key}</label>
                <input id={`crud-key-${key}`} className="form-control" value={keys[key] ?? ''}
                  inputMode={key === 'code' ? 'text' : 'numeric'}
                  pattern={key === 'code' ? '[A-Z][A-Z0-9_]{0,15}' : '[1-9][0-9]*'} required
                  onChange={(event) => setKeys({ ...keys, [key]: event.target.value })} />
              </div>
            ))}
            {resource.requiresToken && (
              <div className="mb-3">
                <label htmlFor="crud-token" className="form-label">Fejlesztői token</label>
                <input id="crud-token" className="form-control" type="password" value={token} required
                  onChange={(event) => setToken(event.target.value)} />
                <div className="form-text">A backend <code>DEV_CRUD_TOKEN</code> értéke.</div>
              </div>
            )}
            {hasBody && (
              <div className="mb-3">
                <label htmlFor="crud-body" className="form-label">Kérés törzse (JSON)</label>
                <textarea id="crud-body" className="form-control font-monospace" rows={8} spellCheck={false}
                  required value={body} onChange={(event) => setBody(event.target.value)} />
              </div>
            )}
            <p className="text-break"><code>{method} {API_BASE_URL}{path}</code></p>
            <button type="submit" className="btn btn-primary">{pending ? 'Küldés…' : 'Küldés'}</button>
          </fieldset>
        </form>

        <section className="col-lg-7" aria-labelledby="crud-response">
          <h2 id="crud-response" className="h5">Válasz</h2>
          {feedback ? (
            <>
              <p className={`alert ${feedback.failed ? 'alert-danger' : 'alert-success'}`}
                role={feedback.failed ? 'alert' : 'status'}>{feedback.title}</p>
              {feedback.details && (
                <pre className="bg-body-tertiary border rounded p-3" style={{ maxHeight: '65vh' }}>
                  {feedback.details}
                </pre>
              )}
            </>
          ) : <p className="text-body-secondary" role="status">{pending ? 'Várakozás a válaszra…' : 'Még nincs válasz.'}</p>}
          {resource.path === '/products' && <ProductImageTest />}
        </section>
      </div>
    </main>
  );
}
