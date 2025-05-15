
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from '@/contexts/AuthContext';
import { signIn, signUp, testUsers } from '@/lib/auth';
import { Building, Loader2, Info } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const Auth = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const tabFromUrl = searchParams.get('tab');
  
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<string>(tabFromUrl === 'register' ? 'register' : 'login');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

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
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);
  
  // Update URL when tab changes
  useEffect(() => {
    const newSearchParams = new URLSearchParams(location.search);
    if (activeTab === 'login') {
      newSearchParams.delete('tab');
    } else {
      newSearchParams.set('tab', activeTab);
    }
    
    const newSearch = newSearchParams.toString();
    const newPath = newSearch ? `${location.pathname}?${newSearch}` : location.pathname;
    
    if (location.search !== `?${newSearch}` && !(!location.search && !newSearch)) {
      navigate(newPath, { replace: true });
    }
  }, [activeTab, location.pathname, location.search, navigate]);

  // Load test user credentials
  const handleSetTestUser = (user: typeof testUsers[0]) => {
    setLoginEmail(user.email);
    setLoginPassword(user.password);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { user, error } = await signIn({
        email: loginEmail,
        password: loginPassword,
      });

      if (user && !error) {
        navigate('/dashboard');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (registerPassword !== registerConfirmPassword) {
      // Display toast for password mismatch
      return;
    }
    
    setIsLoading(true);

    try {
      const { user, error } = await signUp({
        email: registerEmail,
        password: registerPassword,
        fullName,
        userType: userType as 'admin' | 'property_manager' | 'owner' | 'tenant',
      });

      if (user && !error) {
        // Show success message, auto switch to login tab
        setActiveTab("login");
      }
    } finally {
      setIsLoading(false);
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
      <div className="md:w-1/2 bg-immomali-blue p-10 flex flex-col justify-center">
        <div className="text-white max-w-md mx-auto">
          <div className="flex items-center mb-8">
            <Building size={40} />
            <h1 className="text-3xl font-bold ml-2">IMMOMALI</h1>
          </div>
          <h2 className="text-2xl font-bold mb-4">Plateforme de Gestion Immobilière</h2>
          <p className="mb-8">Gérez efficacement vos biens immobiliers, locataires, paiements et maintenance en un seul endroit.</p>
          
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
          <Tabs 
            defaultValue={tabFromUrl === 'register' ? 'register' : 'login'} 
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
                      className="text-sm text-immomali-blue hover:underline"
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
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading}
                >
                  {isLoading ? (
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
                    <AccordionTrigger className="flex items-center text-immomali-blue">
                      <Info size={16} className="mr-2" /> Comptes de test disponibles
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-3">
                        <p className="text-sm text-gray-600 mb-3">
                          Utilisez l'un des comptes suivants pour tester différents rôles :
                        </p>
                        
                        {testUsers.map((user, index) => (
                          <Card key={index} className="p-0 overflow-hidden">
                            <CardContent className="p-4">
                              <div className="flex justify-between items-start">
                                <div className="flex gap-3">
                                  <Avatar>
                                    <AvatarImage src={user.avatar} alt={user.fullName} />
                                    <AvatarFallback>{user.fullName.charAt(0)}</AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="font-medium">{user.fullName}</span>
                                      <Badge className={`${getUserTypeColor(user.userType)} text-white text-xs`}>
                                        {user.userType}
                                      </Badge>
                                    </div>
                                    <p className="text-xs text-gray-600 mb-2">{user.email}</p>
                                    <p className="text-xs text-gray-500">{user.description}</p>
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
                  <Select 
                    onValueChange={setUserType} 
                    value={userType}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="property_manager">Gestionnaire immobilier</SelectItem>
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
                  <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
                  <Input 
                    id="confirmPassword" 
                    type="password" 
                    placeholder="••••••••" 
                    value={registerConfirmPassword} 
                    onChange={(e) => setRegisterConfirmPassword(e.target.value)} 
                    required 
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading}
                >
                  {isLoading ? (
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
