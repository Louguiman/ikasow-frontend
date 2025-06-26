import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Building,
  Users,
  Home,
  CreditCard,
  TrendingUp,
  Calendar,
  Bell,
  ArrowUp,
  ArrowDown,
  List,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const DashboardPage: React.FC = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Tableau de bord</h1>
          <div className="flex items-center space-x-2">
            <Button variant="outline">
              <Calendar className="mr-2 h-4 w-4" /> Mai 2025
            </Button>
            <Button>
              <Bell className="mr-2 h-4 w-4" /> Notifications
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Biens gérés</CardTitle>
              <Building className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">128</div>
              <p className="text-xs text-muted-foreground flex items-center mt-1">
                <span className="text-green-500 flex items-center mr-1">
                  <ArrowUp className="h-3 w-3 mr-0.5" />
                  4%
                </span>
                depuis le mois dernier
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Locataires</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">86</div>
              <p className="text-xs text-muted-foreground flex items-center mt-1">
                <span className="text-green-500 flex items-center mr-1">
                  <ArrowUp className="h-3 w-3 mr-0.5" />
                  2%
                </span>
                depuis le mois dernier
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Taux d'occupation
              </CardTitle>
              <Home className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">94%</div>
              <p className="text-xs text-muted-foreground flex items-center mt-1">
                <span className="text-red-500 flex items-center mr-1">
                  <ArrowDown className="h-3 w-3 mr-0.5" />
                  1%
                </span>
                depuis le mois dernier
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Revenus du mois
              </CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">45 600 €</div>
              <p className="text-xs text-muted-foreground flex items-center mt-1">
                <span className="text-green-500 flex items-center mr-1">
                  <ArrowUp className="h-3 w-3 mr-0.5" />
                  12%
                </span>
                depuis le mois dernier
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Revenus locatifs</CardTitle>
              <CardDescription>
                Performance financière des 6 derniers mois
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80 flex items-center justify-center bg-gray-50 rounded-md">
                <TrendingUp className="h-8 w-8 text-ikasow-blue opacity-50" />
                <span className="ml-2 text-gray-400">
                  Graphique des revenus
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Demandes de maintenance</CardTitle>
              <CardDescription>
                Dernières demandes des locataires
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="flex justify-between items-center">
                    <div className="flex items-start space-x-4">
                      <div className="bg-gray-100 p-2 rounded-full">
                        <List className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          Problème de plomberie
                        </p>
                        <p className="text-xs text-gray-500">
                          Appartement {item}02 - Résidence Les Oliviers
                        </p>
                      </div>
                    </div>
                    <Badge
                      className={
                        item === 1 || item === 3
                          ? "bg-red-100 text-red-800"
                          : "bg-blue-100 text-blue-800"
                      }
                    >
                      {item === 1 || item === 3 ? "Urgent" : "En cours"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Nouveaux clients</CardTitle>
              <CardDescription>Clients enregistrés ce mois-ci</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback>
                        {["JD", "MB", "AC"][item - 1]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">
                        {
                          ["Jean Dupont", "Marie Bernard", "Alex Caron"][
                            item - 1
                          ]
                        }
                      </p>
                      <p className="text-xs text-gray-500">
                        {["Propriétaire", "Locataire", "Prospect"][item - 1]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Biens disponibles</CardTitle>
              <CardDescription>Biens à louer et à vendre</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg text-center">
                  <h4 className="text-xs text-gray-500 mb-1">À Louer</h4>
                  <p className="text-2xl font-bold text-ikasow-blue">24</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <h4 className="text-xs text-gray-500 mb-1">À Vendre</h4>
                  <p className="text-2xl font-bold text-ikasow-teal">18</p>
                </div>
              </div>

              <div className="mt-4">
                <h4 className="text-xs text-gray-500 mb-2">
                  Taux d'occupation par type
                </h4>
                <div className="space-y-2">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span>Appartements</span>
                      <span>88%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="bg-ikasow-lightBlue h-full"
                        style={{ width: "88%" }}
                      ></div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span>Maisons</span>
                      <span>96%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="bg-ikasow-blue h-full"
                        style={{ width: "96%" }}
                      ></div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span>Bureaux</span>
                      <span>74%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="bg-ikasow-teal h-full"
                        style={{ width: "74%" }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Calendrier</CardTitle>
              <CardDescription>Prochains événements et visites</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="flex items-start space-x-4">
                    <div className="bg-gray-100 p-2 rounded-lg text-center min-w-14">
                      <p className="text-xs text-gray-500">
                        {["Lun", "Mar", "Mer", "Jeu"][item - 1]}
                      </p>
                      <p className="text-lg font-bold">{item + 14}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {
                          [
                            "Visite Appartement 302",
                            "Signature de bail",
                            "État des lieux",
                            "Réunion copropriété",
                          ][item - 1]
                        }
                      </p>
                      <p className="text-xs text-gray-500">
                        {
                          [
                            "14:00 - M. Lambert",
                            "10:30 - Mme Robins",
                            "09:00 - Résidence Fleurie",
                            "15:30 - Immeuble Bellevue",
                          ][item - 1]
                        }
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

// Import components used in the Dashboard
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default DashboardPage;
