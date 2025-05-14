
import React from 'react';
import ClientCard, { ClientProps } from './ClientCard';
import { Users } from 'lucide-react';

interface ClientListProps {
  clients: ClientProps[];
}

const ClientList: React.FC<ClientListProps> = ({ clients }) => {
  if (clients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Users className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900">Aucun client trouvé</h3>
        <p className="mt-1 text-sm text-gray-500">
          Modifiez vos critères de recherche ou ajoutez un nouveau client.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {clients.map((client) => (
        <ClientCard key={client.id} client={client} />
      ))}
    </div>
  );
};

export default ClientList;
