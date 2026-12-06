export async function apiRequest(path, { method = 'GET', body } = {}) {
  const isBlob = typeof Blob !== 'undefined' && body instanceof Blob;
  const hasBody = body !== undefined && body !== null;
  const response = await fetch(path, {
    method,
    credentials: 'include',
    headers: hasBody
      ? {
          'Content-Type': isBlob
            ? body.type
            : 'application/json',
        }
      : undefined,
    body: hasBody ? (isBlob ? body : JSON.stringify(body)) : undefined,
  });

  const responseText = await response.text();
  let data = null;
  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error('The server returned an invalid response.');
    }
  }

  if (!response.ok) {
    throw new Error(data?.error || 'The request could not be completed.');
  }
  return data;
}
