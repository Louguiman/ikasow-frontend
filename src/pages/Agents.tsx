import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ADMIN_ROUTES } from "@/lib/routes";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useGetUsersQuery } from "@/store/api/usersApi";
import { UserRole } from "@/lib/permissions";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Loader2, Users } from "lucide-react";

const Agents: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  // The users endpoint takes a typed `role` filter (FilterUserDto), so this is
  // a real server-side filter rather than a client-side filter over every user.
  const { data, isLoading, error } = useGetUsersQuery({
    page: 1,
    limit: 50,
    role: UserRole.AGENT,
    ...(searchTerm.trim() && { search: searchTerm.trim() }),
  });

  const agents = data?.data ?? [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(ADMIN_ROUTES.users)}
            aria-label="Retour"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Users className="h-5 w-5" />
              Agents
            </h1>
            <p className="text-sm text-muted-foreground">
              Utilisateurs de votre agence ayant le rôle Agent.
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Liste des agents</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Rechercher un agent..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : error ? (
              <p className="text-sm text-muted-foreground">
                Impossible de charger les agents.
              </p>
            ) : agents.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucun agent trouvé.
              </p>
            ) : (
              <ul className="divide-y">
                {agents.map((agent) => (
                  <li
                    key={agent.id}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <div>
                      <p className="font-medium">
                        {agent.firstName} {agent.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {agent.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        className={
                          agent.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }
                      >
                        {agent.isActive ? "Actif" : "Inactif"}
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          navigate(ADMIN_ROUTES.userDetail(agent.id))
                        }
                      >
                        Détails
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Agents;
