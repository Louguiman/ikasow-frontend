import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { useLoginMutation } from "@/store/api/authApi";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

const LoginForm: React.FC = () => {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [login, { isLoading }] = useLoginMutation();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const result = await login({
        email: formData.email,
        password: formData.password,
      }).unwrap();

      // Update auth context with user data
      setUser(result.user);

      toast.success(`Bienvenue, ${result.user.firstName} ${result.user.lastName}!`);
      navigate("/dashboard");
    } catch (error: any) {
      console.error("Login error:", error);
      
      // Error is already handled by the API client interceptor
      // But we can add specific handling here if needed
      if (error.status === 401) {
        toast.error("Email ou mot de passe incorrect.");
      } else if (!error.status) {
        // Network error or other issue not caught by interceptor
        toast.error("Une erreur est survenue lors de la connexion.");
      }
    }
  };

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center text-ikasow-blue">
          Connexion IKASOW
        </CardTitle>
        <CardDescription className="text-center">
          Entrez vos identifiants pour accéder à votre compte
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="votre@email.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Mot de passe</Label>
              <a
                href="#"
                className="text-sm text-ikasow-blue hover:text-ikasow-lightBlue"
              >
                Mot de passe oublié?
              </a>
            </div>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-ikasow-blue hover:bg-ikasow-navy"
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
      </CardContent>
      <CardFooter>
        <p className="text-center text-sm text-gray-600 mt-4 w-full">
          Pour la démo, utilisez les comptes test: admin@ikasow.com,
          manager@ikasow.com, owner@ikasow.com, ou tenant@ikasow.com (mot de
          passe: Password123!)
        </p>
      </CardFooter>
    </Card>
  );
};

export default LoginForm;
