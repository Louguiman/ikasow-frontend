/**
 * Fetching a document's bytes.
 *
 * `/files/:filename` is **not** a public URL. `FilesController` is decorated
 * `@Public()` and delegates every decision to `FileAccessGuard`, which serves a
 * published property's image to anyone but a document only to a platform admin or
 * a member of the document's own agency.
 *
 * That is why this exists instead of `href={...}` or `<img src={...}>`: a
 * browser navigation or an image request cannot carry the `Authorization` header,
 * so both would 403 on a document the user is entitled to. Hence a `fetch` with
 * the bearer token and an object URL.
 *
 * The object URL is revoked on the next tick. Without that, every downloaded file
 * stays pinned in memory for the life of the tab, and repeated downloads of a
 * 10MB scan are a slow leak.
 */
import { API_BASE_URL } from '@/store/api/baseQuery';

/**
 * Pure so it can be asserted without a browser.
 *
 * Takes the document **id**, not the stored filename: the authenticated route is
 * keyed by id, and the id is the thing the server can scope on the caller's
 * agency. The stored name is an implementation detail of the disk.
 */
export const buildFileUrl = (id: string): string =>
  `${API_BASE_URL}/documents/${encodeURIComponent(id)}/file`;

/**
 * The name to save under, preferring the server's `Content-Disposition`.
 *
 * `originalName` is what the user uploaded, so the fallback is that rather than
 * the stored name (`1700000000-abcdef0123456789.pdf`), which is a name no human
 * wants in their Downloads folder. A server-supplied name is still untrusted
 * input, so the path separators are stripped.
 */
export const resolveDownloadName = (
  contentDisposition: string | null,
  originalName: string
): string => {
  const fromHeader = contentDisposition?.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i)?.[1];

  const candidate = fromHeader
    ? decodeURIComponent(fromHeader)
    : originalName || 'document';

  return candidate.split(/[\\/]/).pop() || 'document';
};

const triggerDownload = (blob: Blob, name: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Revoked on a macrotask: revoking synchronously can beat the click in some
  // browsers and abort the download.
  setTimeout(() => URL.revokeObjectURL(url), 0);
};

/**
 * Downloads one document. Throws with a readable message so the caller can put
 * it in a toast — a 404 here means "not this agency or no longer there", and a
 * 403 means "not a document you may see", and neither is worth a silent no-op.
 */
export const downloadDocumentFile = async (id: string): Promise<void> => {
  const token = localStorage.getItem('access_token');

  const response = await fetch(buildFileUrl(id), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error("Vous n'avez pas accès à ce document.");
    }
    if (response.status === 404) {
      throw new Error('Document introuvable.');
    }
    throw new Error('Le téléchargement a échoué.');
  }

  const blob = await response.blob();
  // The id is the fallback name: the server sets `Content-Disposition` with the
  // name the user uploaded, but a response without it must still save as
  // something rather than as `document`.
  triggerDownload(
    blob,
    resolveDownloadName(response.headers.get('Content-Disposition'), id)
  );
};
