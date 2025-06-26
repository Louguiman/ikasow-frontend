import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchDocumentById, updateDocument } from "@/lib/api/documents";

const DocumentEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: document, isLoading } = useQuery({
    queryKey: ["document", id],
    queryFn: () => (id ? fetchDocumentById(id) : null),
    enabled: !!id,
  });
  const [form, setForm] = useState({
    title: "",
    description: "",
  });
  React.useEffect(() => {
    if (document)
      setForm({
        title: document.title,
        description: document.description || "",
      });
  }, [document]);
  const mutation = useMutation({
    mutationFn: (data: any) => updateDocument(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["documents"]);
      navigate("/documents");
    },
  });
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(form);
  };
  if (isLoading) return <div>Chargement...</div>;
  if (!document) return <div>Document introuvable</div>;
  return (
    <DashboardLayout>
      <Card>
        <CardHeader>
          <CardTitle>Modifier le document</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block mb-1">Titre</label>
              <Input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className="block mb-1">Description</label>
              <Textarea
                name="description"
                value={form.description}
                onChange={handleChange}
              />
            </div>
            <Button type="submit" className="bg-ikasow-blue">
              Enregistrer
            </Button>
          </form>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
};

export default DocumentEdit;
