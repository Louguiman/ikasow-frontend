import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useLoginMutation, useRegisterMutation } from "@/store/api/authApi";
import { toast } from "sonner";
import { Building, Loader2, Info, UserIcon } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const Auth = () => {
  const [activeTab, setActiveTab] = useState<string>("login");
  const { isAuthenticated, setUser } = useAuth();
  const navigate = useNavigate();
  const [login, { isLoading: isLoginLoading }] = useLoginMutation();
  const [register, { isLoading: isRegisterLoading }] = useRegisterMutation();

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register form state
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [userType, setUserType] = useState<string>("");

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  // Test users for demo
  const testUsers = [
    {
      email: "admin@ikasow.com",
      password: "Password123!",
      fullName: "Admin User",
      userType: "admin",
      description: "Accès complet à toutes les fonctionnalités",
      avatar: "/avatars/admin.png"
    },
    {
      email: "agent@ikasow.com",
      password: "Password123!",
      fullName: "Agent User",
      userType: "agent",
      description: "Gestion des propriétés et clients",
      avatar: "/avatars/agent.png"
    },
    {
      email: "accountant@ikasow.com",
      password: "Password123!",
      fullName: "Accountant User",
      userType: "accountant",
      description: "Gestion financière et facturation",
      avatar: "/avatars/accountant.png"
    }
  ];

  // Load test user credentials
  const handleSetTestUser = (user: typeof testUsers[0]) => {
    setLoginEmail(user.email);
    setLoginPassword(user.password);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const result = await login({
        email: loginEmail,
        password: loginPassword,
      }).unwrap();

      setUser(result.user);
      toast.success(`Bienvenue, ${result.user.firstName} ${result.user.lastName}!`);
      navigate("/dashboard");
    } catch (error: any) {
      // Error already handled by API client interceptor
      if (error.status === 401) {
        toast.error("Email ou mot de passe incorrect.");
      }
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (registerPassword !== registerConfirmPassword) {
      toast.error("Les mots de passe ne correspondent pas.");
      return;
    }

    if (registerPassword.length < 8) {
      toast.error("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    try {
      // Split full name into first and last name
      const nameParts = fullName.trim().split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || nameParts[0] || '';

      // Map userType to backend role
      const roleMap: Record<string, string> = {
        'property_manager': 'agent',
        'owner': 'client',
        'tenant': 'tenant'
      };

      const result = await register({
        email: registerEmail,
        password: registerPassword,
        firstName,
        lastName,
        role: roleMap[userType] || 'client'
      }).unwrap();

      toast.success("Inscription réussie! Vous pouvez maintenant vous connecter.");
      setActiveTab("login");
      setLoginEmail(registerEmail);
      setLoginPassword(registerPassword);
    } catch (error: any) {
      // Error already handled by API client interceptor
      if (error.status === 409) {
        toast.error("Un compte avec cet email existe déjà.");
      }
    }
  };

  const getUserTypeColor = (type: string) => {
    switch (type) {
      case "admin":
        return "bg-red-500";
      case "property_manager":
        return "bg-blue-500";
      case "owner":
        return "bg-green-500";
      case "tenant":
        return "bg-purple-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
      <div className="md:w-1/2 bg-ikasow-blue p-10 flex flex-col justify-center">
        <div className="text-white max-w-md mx-auto">
          <div className="flex items-center mb-8">
            <Building size={40} />
            <h1 className="text-3xl font-bold ml-2">IKASOW</h1>
          </div>
          <h2 className="text-2xl font-bold mb-4">
            Plateforme de Gestion Immobilière
          </h2>
          <p className="mb-8">
            Gérez efficacement vos biens immobiliers, locataires, paiements et
            maintenance en un seul endroit.
          </p>

          <div className="hidden md:block">
            <h3 className="text-xl font-semibold mb-4">Fonctionnalités</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>Gestion complète des propriétés et des locataires</li>
              <li>Suivi des baux et des paiements</li>
              <li>Gestion des demandes de maintenance</li>
              <li>Stockage sécurisé de documents</li>
              <li>Calendrier et rappels d'événements</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="md:w-1/2 p-10 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="flex items-center mb-8  justify-center">
            <img
              src="assets/img/logo/logo-ikasow.svg"
              alt="logo"
              style={{ width: "350px", height: "auto" }}
            />
          </div>
          <Tabs
            defaultValue="login"
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="login">Connexion</TabsTrigger>
              <TabsTrigger value="register">Inscription</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="votre@email.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="password">Mot de passe</Label>
                    <a
                      href="#"
                      className="text-sm text-ikasow-blue hover:underline"
                    >
                      Mot de passe oublié?
                    </a>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoginLoading}>
                  {isLoginLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Connexion en cours...
                    </>
                  ) : (
                    "Se connecter"
                  )}
                </Button>
              </form>

              {/* Test Users Section */}
              <div className="mt-6">
                <Accordion type="single" collapsible>
                  <AccordionItem value="test-users">
                    <AccordionTrigger className="flex items-center text-ikasow-blue">
                      <Info size={16} className="mr-2" /> Comptes de test
                      disponibles
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-3">
                        <p className="text-sm text-gray-600 mb-3">
                          Utilisez l'un des comptes suivants pour tester
                          différents rôles :
                        </p>

                        {testUsers.map((user, index) => (
                          <Card key={index} className="p-0 overflow-hidden">
                            <CardContent className="p-4">
                              <div className="flex justify-between items-start">
                                <div className="flex gap-3">
                                  <Avatar>
                                    <AvatarImage
                                      src={user.avatar}
                                      alt={user.fullName}
                                    />
                                    <AvatarFallback>
                                      {user.fullName.charAt(0)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="font-medium">
                                        {user.fullName}
                                      </span>
                                      <Badge
                                        className={`${getUserTypeColor(
                                          user.userType
                                        )} text-white text-xs`}
                                      >
                                        {user.userType}
                                      </Badge>
                                    </div>
                                    <p className="text-xs text-gray-600 mb-2">
                                      {user.email}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {user.description}
                                    </p>
                                  </div>
                                </div>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleSetTestUser(user)}
                                  className="text-xs ml-2"
                                >
                                  Utiliser
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Nom complet</Label>
                  <Input
                    id="fullName"
                    placeholder="Jean Dupont"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="registerEmail">Email</Label>
                  <Input
                    id="registerEmail"
                    type="email"
                    placeholder="votre@email.com"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="userType">Type d'utilisateur</Label>
                  <Select onValueChange={setUserType} value={userType} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="property_manager">
                        Gestionnaire immobilier
                      </SelectItem>
                      <SelectItem value="owner">Propriétaire</SelectItem>
                      <SelectItem value="tenant">Locataire</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="registerPassword">Mot de passe</Label>
                  <Input
                    id="registerPassword"
                    type="password"
                    placeholder="••••••••"
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">
                    Confirmer le mot de passe
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={registerConfirmPassword}
                    onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isRegisterLoading}>
                  {isRegisterLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Inscription en cours...
                    </>
                  ) : (
                    "S'inscrire"
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Auth;
