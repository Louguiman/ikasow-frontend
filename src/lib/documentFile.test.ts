import { describe, it, expect } from 'vitest';
import { buildFileUrl, resolveDownloadName } from './documentFile';

/**
 * `/files/:filename` is served by `FilesController`, which is `@Public()` and
 * delegates to `FileAccessGuard`. A property image of a *published* property is
 * served to anyone; a document is served only to a platform admin or a member of
 * the document's own agency. Both answers come back through the same URL, which
 * is why the client cannot treat it as a public asset.
 */
describe('documentFile', () => {
  describe('buildFileUrl', () => {
    it('targets the authenticated document route, not the public files route', () => {
      // `/files/:filename` is `@Public()`, so `JwtAuthGuard` never runs on it and
      // `FileAccessGuard` refuses every document there whatever token is sent.
      // The authenticated route is the only one that can serve the bytes.
      expect(buildFileUrl('abc-123')).toContain('/api/documents/abc-123/file');
      expect(buildFileUrl('abc-123')).not.toContain('/files/');
    });

    it('targets the API prefix, not the bare host', () => {
      // The backend mounts everything under `api`. Building the URL by hand and
      // forgetting the prefix is a 404 that looks like a missing file.
      expect(buildFileUrl('abc')).toMatch(/\/api\/documents\/abc\/file$/);
    });

    it('escapes the id', () => {
      expect(buildFileUrl('a b/c')).toContain('a%20b%2Fc');
    });
  });

  describe('resolveDownloadName', () => {
    it('prefers the server Content-Disposition name', () => {
      expect(
        resolveDownloadName('attachment; filename="Contrat%20de%20bail.pdf"', '1700000-abc.pdf')
      ).toBe('Contrat de bail.pdf');
    });

    it('handles the RFC 5987 extended form', () => {
      expect(
        resolveDownloadName("attachment; filename*=UTF-8''Quittance%20de%20loyer.pdf", 'x.pdf')
      ).toBe('Quittance de loyer.pdf');
    });

    it("falls back to the original name, not the stored one", () => {
      // `1700000000-abcdef.pdf` is a name no human wants in a Downloads folder.
      expect(resolveDownloadName(null, 'Contrat de bail.pdf')).toBe('Contrat de bail.pdf');
    });

    it('strips path separators from a server-supplied name', () => {
      // The header is untrusted input: a name of `../../.bashrc` must not become
      // the download's path.
      expect(resolveDownloadName('attachment; filename="../../.bashrc"', 'x.pdf')).toBe(
        '.bashrc'
      );
    });

    it('never resolves to an empty name', () => {
      expect(resolveDownloadName(null, '')).toBe('document');
      expect(resolveDownloadName('attachment; filename=""', 'x.pdf')).toBe('x.pdf');
    });
  });
});
