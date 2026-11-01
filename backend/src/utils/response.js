// Every successful response uses the same envelope: { "data": ... }

export function ok(res, data) {
  res.status(200).json({ data });
}

export function created(res, data) {
  res.status(201).json({ data });
}

export function noContent(res) {
  res.status(204).end();
}
