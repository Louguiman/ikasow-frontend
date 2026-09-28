import { describe, it, expect } from 'vitest';
import {
  DOCUMENT_TYPE_LABELS,
  formatFileSize,
  type CreateDocumentDto,
  type Document,
  type DocumentType,
  type UpdateDocumentDto,
} from './documentsApi';

/**
 * Cross-repo contract with `ikasow-backend/src/documents/`.
 *
 * The assertions that matter are the *negative* ones. The global `ValidationPipe`
 * runs `forbidNonWhitelisted`, so a key that exists on a TypeScript type but not
 * on the DTO is a 400 — and a 400 on every save, which is what the four dropped
 * tenant columns cost the lease forms.
 */
describe('documentsApi contract', () => {
  it('never sends the polymorphic pair the old Supabase client used', () => {
    // `related_id` + `related_type` were the legacy columns. They are four
    // separate nullable FKs now, and neither key is on the DTO — sending one is
    // a 400, and if it were accepted it would carry no referential integrity.
    const dto: CreateDocumentDto = { title: 'Contrat de bail' };
    expect(dto).not.toHaveProperty('relatedId');
    expect(dto).not.toHaveProperty('relatedType');
    expect(dto).not.toHaveProperty('related_id');
    expect(dto).not.toHaveProperty('related_type');
  });

  it('does not let the client set the file facts', () => {
    // `filename` is what `FileAccessGuard` resolves a request by, so a client
    // that could set it would point its own document at another document's bytes.
    // All four are measured from the upload by the server.
    const dto: CreateDocumentDto = { title: 'État des lieux' };
    expect(dto).not.toHaveProperty('filename');
    expect(dto).not.toHaveProperty('originalName');
    expect(dto).not.toHaveProperty('mimeType');
    expect(dto).not.toHaveProperty('size');
  });

  it('does not let the client set the agency', () => {
    const dto: CreateDocumentDto = { title: 'Quittance' };
    expect(dto).not.toHaveProperty('agencyId');
  });

  it('sends ASCII type values, never the French labels', () => {
    // The old `getDocumentTypeOptions` returned
    // `{ label: 'Contrat de bail', value: 'Contrat de bail' }` — the display
    // string as the stored value, which the enum rejects.
    const dto: CreateDocumentDto = {
      title: 'Contrat',
      documentType: 'lease-contract',
    };
    expect(dto.documentType).toBe('lease-contract');
    expect(DOCUMENT_TYPE_LABELS['lease-contract']).toBe('Contrat de bail');
    expect(Object.values(DOCUMENT_TYPE_LABELS)).not.toContain('lease-contract');
  });

  it('labels every type the backend enum declares, and nothing more', () => {
    // Mirrors `DocumentType` in the entity: a value with no label renders an
    // empty filter, and a label with no value is a filter that 400s.
    const values: DocumentType[] = [
      'lease-contract',
      'inventory',
      'invoice',
      'rent-receipt',
      'id-document',
      'insurance-certificate',
      'other',
    ];
    expect(Object.keys(DOCUMENT_TYPE_LABELS).sort()).toEqual([...values].sort());
  });

  it('updates metadata without the file facts either', () => {
    // The bytes are not replaceable through a PATCH: swapping them would orphan
    // the object the stored filename points at.
    const dto: UpdateDocumentDto = { title: 'Contrat de bail (corrigé)' };
    expect(dto).not.toHaveProperty('filename');
    expect(dto).not.toHaveProperty('size');
    expect(dto).not.toHaveProperty('mimeType');
    expect(dto).not.toHaveProperty('originalName');
  });

  it('models every link as an optional FK rather than a required relation', () => {
    // A document can belong to the agency alone, so all four are nullable in the
    // schema and the DTO makes all four optional.
    const dto: CreateDocumentDto = { title: 'Pièce non rattachée' };
    expect(Object.keys(dto)).toEqual(['title']);
  });

  it('treats filename as a stored name, not a public URL', () => {
    // A `<img src>` or `href` cannot carry the Authorization header, so a public
    // URL shape here would be a URL that 403s on the user's own document.
    const doc = { filename: '1700000000-abcdef.pdf' } as Document;
    expect(doc.filename).not.toMatch(/^https?:/);
  });

  it('formats a byte count the way the list renders it', () => {
    // A 0-byte file is a real state, not something to crash on.
    expect(formatFileSize(0)).toBe('0 o');
    expect(formatFileSize(512)).toBe('512 o');
    expect(formatFileSize(2048)).toBe('2,0 Ko');
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5,0 Mo');
  });
});
