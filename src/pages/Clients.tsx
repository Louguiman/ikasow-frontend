
import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import ClientList from '@/components/client/ClientList';
import { Button } from '@/components/ui/button';
import { Plus, Search } from 'lucide-react';
import { ClientProps } from '@/components/client/ClientCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';

const ClientsPage: React.FC = () => {
  // Mock data for clients
  const mockClients: ClientProps[] = [
    {
      id: '1',
      name: 'Sophie Martin',
      email: 'sophie.martin@example.com',
      phone: '+33 6 12 34 56 78',
      address: '15 rue des Fleurs, Paris',
      type: 'locataire',
      createdAt: '2023-10-15',
    },
    {
      id: '2',
      name: 'Thomas Dubois',
      email: 'thomas.dubois@example.com',
      phone: '+33 6 23 45 67 89',
      address: '8 avenue Victor Hugo, Lyon',
      type: 'propriétaire',
      createdAt: '2023-08-20',
    },
    {
      id: '3',
      name: 'Emma Bernard',
      email: 'emma.bernard@example.com',
      phone: '+33 6 34 56 78 90',
      address: '42 boulevard de la Mer, Nice',
      type: 'locataire',
      createdAt: '2024-01-05',
    },
    {
      id: '4',
      name: 'Lucas Petit',
      email: 'lucas.petit@example.com',
      phone: '+33 6 45 67 89 01',
      address: '',
      type: 'prospect',
      createdAt: '2024-02-28',
    },
    {
      id: '5',
      name: 'Chloé Leroy',
      email: 'chloe.leroy@example.com',
      phone: '+33 6 56 78 90 12',
      address: '3 place du Marché, Bordeaux',
      type: 'propriétaire',
      createdAt: '2022-11-10',
    },
    {
      id: '6',
      name: 'Maxime Roux',
      email: 'maxime.roux@example.com',
      phone: '+33 6 67 89 01 23',
      address: '17 rue Nationale, Lille',
      type: 'locataire',
      createdAt: '2023-06-18',
    },
  ];

  // Filter clients by type based on active tab
  const getClientsByType = (type?: string) => {
    if (!type || type === 'tous') return mockClients;
    return mockClients.filter(client => client.type === type);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Clients & Locataires</h1>
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Ajouter un client
          </Button>
        </div>
        
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative w-full md:w-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input 
              placeholder="Rechercher un client..." 
              className="pl-10 w-full md:w-80" 
            />
          </div>
        </div>
        
        <Tabs defaultValue="tous" className="w-full">
          <TabsList className="w-full md:w-auto grid grid-cols-4 md:inline-flex">
            <TabsTrigger value="tous">Tous</TabsTrigger>
            <TabsTrigger value="locataire">Locataires</TabsTrigger>
            <TabsTrigger value="propriétaire">Propriétaires</TabsTrigger>
            <TabsTrigger value="prospect">Prospects</TabsTrigger>
          </TabsList>
          
          <TabsContent value="tous" className="mt-6">
            <ClientList clients={getClientsByType('tous')} />
          </TabsContent>
          
          <TabsContent value="locataire" className="mt-6">
            <ClientList clients={getClientsByType('locataire')} />
          </TabsContent>
          
          <TabsContent value="propriétaire" className="mt-6">
            <ClientList clients={getClientsByType('propriétaire')} />
          </TabsContent>
          
          <TabsContent value="prospect" className="mt-6">
            <ClientList clients={getClientsByType('prospect')} />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default ClientsPage;
