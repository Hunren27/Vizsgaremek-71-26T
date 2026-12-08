import { useState } from 'react';
import type { FormEvent } from 'react';
import { HttpClient } from '../../api/http/HttpClient';
import { HttpError } from '../../api/http/HttpError';
import { API_BASE_URL } from '../../config';

const http = new HttpClient(API_BASE_URL);

export function ProductImageTest() {
  const [productId, setProductId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const operation = submitter instanceof HTMLButtonElement ? submitter.value : 'view';
    const path = `/products/${encodeURIComponent(productId)}/image`;

    setError('');
    setMessage('');
    if (operation === 'upload' && !file) {
      setError('Válassz ki egy képfájlt.');
      return;
    }
    if (operation === 'remove' && !window.confirm(`Törlöd a(z) ${productId}. termék képét?`)) {
      return;
    }

    setPending(true);
    try {
      if (operation === 'remove') {
        await http.delete(path);
        setPreview('');
        setMessage('A kép törölve.');
      } else {
        if (operation === 'upload' && file) {
          await http.put<void>(path, file);
          setMessage('A kép mentve.');
        }
        setPreview(`${API_BASE_URL}${path}?preview=${Date.now()}`);
      }
    } catch (failure) {
      setError(failure instanceof HttpError ? `HTTP ${failure.status} · ${failure.message}` : 'A művelet nem sikerült.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="border-top mt-4 pt-3" onSubmit={submit}>
      <fieldset disabled={pending}>
        <legend className="h5">Termékkép</legend>
        <label htmlFor="crud-image-id" className="form-label">Termékazonosító</label>
        <input id="crud-image-id" className="form-control mb-3" inputMode="numeric" pattern="[1-9][0-9]*"
          required value={productId} onChange={(event) => {
            setProductId(event.target.value);
            setPreview('');
            setMessage('');
            setError('');
          }} />
        <label htmlFor="crud-image-file" className="form-label">Képfájl (JPEG, PNG vagy WebP)</label>
        <input id="crud-image-file" className="form-control mb-3" type="file" accept="image/jpeg,image/png,image/webp"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
        <div className="d-flex flex-wrap gap-2">
          <button type="submit" value="view" className="btn btn-outline-primary">Megtekintés</button>
          <button type="submit" value="upload" className="btn btn-primary">Kép mentése</button>
          <button type="submit" value="remove" className="btn btn-outline-danger">Kép törlése</button>
        </div>
      </fieldset>
      {message && <p className="mt-2 mb-0" role="status">{message}</p>}
      {error && <p className="text-danger mt-2 mb-0" role="alert">{error}</p>}
      {preview && <img className="img-thumbnail mt-3" src={preview} alt="Termékkép" style={{ maxHeight: '12rem' }}
        onError={() => {
          setPreview('');
          setError('A termékkép nem érhető el.');
        }} />}
    </form>
  );
}
