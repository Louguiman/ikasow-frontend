import React, { useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowLeft, Save, Loader2, Upload, X } from "lucide-react";
import { ADMIN_ROUTES } from "@/lib/routes";
import { useGetPropertiesQuery } from "@/store/api/propertiesApi";
import { useGetTenantsQuery } from "@/store/api/tenantsApi";
import { useGetClientsQuery } from "@/store/api/clientsApi";
import { useGetInvoicesQuery } from "@/store/api/invoicesApi";
import {
  useCreateDocumentMutation,
  useUpdateDocumentMutation,
  DOCUMENT_TYPE_LABELS,
  type Document,
  type DocumentType,
} from "@/store/api/documentsApi";

interface DocumentFormProps {
  /** Present on the edit route; absent on the new one. */
  document?: Document;
  defaultPropertyId?: string;
  defaultTenantId?: string;
}

/** The server's allowlist, restated so the UI does not offer a rejected file. */
const ACCEPTED_TYPES = ".pdf,.jpg,.jpeg,.png,.webp";
const MAX_SIZE = 10 * 1024 * 1024;

const NONE = "__none__";

/**
 * One form for create and edit.
 *
 * **The file input only exists on create.** The route is `PATCH` for metadata;
 * replacing the bytes would orphan the object the stored `filename` points at,
 * so a replacement is a new upload. The chosen file is therefore not editable
 * here, and saying so is better than a disabled input that looks broken.
 *
 * The four links are a `<Select>` of real rows rather than a UUID field, and each
 * is independent: a document can hang off an invoice and nothing else. There is no
 * `relatedId`/`relatedType` pair — the server checks each id against the caller's
 * agency, and a pair would carry no such guarantee.
 */
export const DocumentForm: React.FC<DocumentFormProps> = ({
  document,
  defaultPropertyId,
  defaultTenantId,
}) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEdit = Boolean(document);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const propertyIdFromQuery = searchParams.get("property") ?? undefined;
  const tenantIdFromQuery = searchParams.get("tenant") ?? undefined;
  const invoiceIdFromQuery = searchParams.get("invoice") ?? undefined;
  const clientIdFromQuery = searchParams.get("client") ?? undefined;

  const { data: propertiesData } = useGetPropertiesQuery({ page: 1, limit: 100 });
  const { data: tenantsData } = useGetTenantsQuery({ page: 1, limit: 100 });
  const { data: clientsData } = useGetClientsQuery({ page: 1, limit: 100 });
  const { data: invoicesData } = useGetInvoicesQuery({ page: 1, limit: 100 });

  const [createDocument, { isLoading: isCreating }] = useCreateDocumentMutation();
  const [updateDocument, { isLoading: isUpdating }] = useUpdateDocumentMutation();

  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [formData, setFormData] = useState({
    title: document?.title ?? "",
    description: document?.description ?? "",
    documentType: (document?.documentType ?? "other") as DocumentType,
    propertyId: document?.propertyId ?? defaultPropertyId ?? propertyIdFromQuery ?? "",
    tenantId: document?.tenantId ?? defaultTenantId ?? tenantIdFromQuery ?? "",
    clientId: document?.clientId ?? clientIdFromQuery ?? "",
    invoiceId: document?.invoiceId ?? invoiceIdFromQuery ?? "",
  });

  const isSaving = isCreating || isUpdating;

  const pickFile = (picked: File | null) => {
    if (!picked) {
      setFile(null);
      return;
    }
    // Checked here so the message names the file, and again on the server: the
    // browser's `accept` is a hint, not a boundary.
    const allowed = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
    ];
    if (!allowed.includes(picked.type)) {
      toast.error("Format non accepté. Formats autorisés : PDF, JPEG, PNG, WebP.");
      return;
    }
    if (picked.size > MAX_SIZE) {
      toast.error("Le fichier dépasse la taille maximale de 10 Mo.");
      return;
    }
    setFile(picked);
    // A title the operator has not typed yet is almost always the filename, and
    // not typing it twice is the point of the upload form.
    if (!formData.title) {
      setFormData((prev) => ({
        ...prev,
        title: picked.name.replace(/\.[^.]+$/, ""),
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error("L'intitulé du document est obligatoire.");
      return;
    }
    if (!isEdit && !file) {
      toast.error("Veuillez choisir un fichier.");
      return;
    }

    try {
      if (document) {
        await updateDocument({
          id: document.id,
          data: {
            title: formData.title.trim(),
            description: formData.description || undefined,
            documentType: formData.documentType,
            propertyId: formData.propertyId || undefined,
            tenantId: formData.tenantId || undefined,
            clientId: formData.clientId || undefined,
            invoiceId: formData.invoiceId || undefined,
          },
        }).unwrap();
        toast.success("Le document a été mis à jour.");
        navigate(ADMIN_ROUTES.documentDetail(document.id));
        return;
      }

      // multipart/form-data. The API takes the file as a `file` part and the
      // metadata as ordinary fields; `size`, `mimeType` and `filename` are
      // deliberately absent because the server measures them from the upload.
      const body = new FormData();
      if (file) {
        body.append("file", file);
      }
      body.append("title", formData.title.trim());
      if (formData.description) {
        body.append("description", formData.description);
      }
      body.append("documentType", formData.documentType);
      for (const key of ["propertyId", "tenantId", "clientId", "invoiceId"] as const) {
        if (formData[key]) {
          body.append(key, formData[key]);
        }
      }

      const created = await createDocument(body).unwrap();
      toast.success("Le document a été ajouté.");
      navigate(ADMIN_ROUTES.documentDetail(created.id));
    } catch (error) {
      if (
        error &&
        typeof error === "object" &&
        "status" in error &&
        error.status === 403
      ) {
        toast.error("Vous n'avez pas les permissions nécessaires pour gérer les documents.");
      } else if (
        error &&
        typeof error === "object" &&
        "data" in error &&
        (error.data as { message?: string })?.message
      ) {
        toast.error((error.data as { message: string }).message);
      } else {
        toast.error("Erreur lors de l'enregistrement du document.");
      }
    }
  };

  const handleBack = () => {
    navigate(
      document ? ADMIN_ROUTES.documentDetail(document.id) : ADMIN_ROUTES.documents
    );
  };

  const handleSelectChange = (name: keyof typeof formData, value: string) => {
    // Radix's Select has no "no value" state, so a sentinel stands in for it.
    setFormData((prev) => ({ ...prev, [name]: value === NONE ? "" : value }));
  };

  const renderLinkSelect = (
    id: "propertyId" | "tenantId" | "clientId" | "invoiceId",
    label: string,
    placeholder: string,
    options: { id: string; label: string }[]
  ) => (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={formData[id] || NONE}
        onValueChange={(value) => handleSelectChange(id, value)}
      >
        <SelectTrigger id={id}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>Aucun lien</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-4">
        <Button type="button" variant="ghost" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">
          {isEdit ? "Modifier le document" : "Nouveau document"}
        </h1>
      </div>

      {isEdit && document && (
        <p className="text-sm text-gray-500">
          Fichier actuel : <strong>{document.originalName}</strong> (
          {(document.size / 1024).toFixed(0)} Ko). Le fichier lui-même ne se
          remplace pas ici — téléversez un nouveau document pour changer les
          pièces jointes.
        </p>
      )}

      {!isEdit && (
        <Card>
          <CardHeader>
            <CardTitle>Fichier</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                pickFile(e.dataTransfer.files?.[0] ?? null);
              }}
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                isDragging ? "border-ikasow-blue bg-blue-50" : "border-gray-300"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_TYPES}
                className="hidden"
                onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
              />
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <Upload className="h-5 w-5 text-ikasow-blue" />
                  <span className="text-sm font-medium">{file.name}</span>
                  <span className="text-sm text-gray-500">
                    ({(file.size / 1024).toFixed(0)} Ko)
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <>
                  <Upload className="mx-auto h-8 w-8 mb-2 text-gray-400" />
                  <p className="text-sm text-gray-500">
                    Glissez un fichier ici, ou
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Parcourir
                  </Button>
                  <p className="text-xs text-gray-400 mt-2">
                    PDF, JPEG, PNG ou WebP — 10 Mo maximum
                  </p>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Informations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="title">Intitulé *</Label>
              <Input
                id="title"
                name="title"
                required
                value={formData.title}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="Contrat de bail — 12 rue des Lilas"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="documentType">Type de document</Label>
              <Select
                value={formData.documentType}
                onValueChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    documentType: value as DocumentType,
                  }))
                }
              >
                <SelectTrigger id="documentType">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(DOCUMENT_TYPE_LABELS) as DocumentType[]).map((type) => (
                    <SelectItem key={type} value={type}>
                      {DOCUMENT_TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, description: e.target.value }))
              }
              rows={3}
              placeholder="Signé le 2026-01-04, deux exemplaires…"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Rattachement</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500 mb-4">
            facultatif — un document peut être rattaché à plusieurs éléments, ou à
            aucun.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderLinkSelect(
              "propertyId",
              "Bien",
              "Aucun bien",
              (propertiesData?.data ?? []).map((property) => ({
                id: property.id,
                label: property.title,
              }))
            )}
            {renderLinkSelect(
              "tenantId",
              "Locataire",
              "Aucun locataire",
              (tenantsData?.data ?? []).map((tenant) => ({
                id: tenant.id,
                label: `${tenant.firstName} ${tenant.lastName}`,
              }))
            )}
            {renderLinkSelect(
              "clientId",
              "Client",
              "Aucun client",
              (clientsData?.data ?? []).map((client) => ({
                id: client.id,
                label: `${client.firstName} ${client.lastName}`,
              }))
            )}
            {renderLinkSelect(
              "invoiceId",
              "Facture",
              "Aucune facture",
              (invoicesData?.data ?? []).map((invoice) => ({
                id: invoice.id,
                label: invoice.invoiceNumber,
              }))
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={handleBack}>
          Annuler
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          <Save className="mr-2 h-4 w-4" />
          {isEdit ? "Enregistrer" : "Téléverser"}
        </Button>
      </div>
    </form>
  );
};
