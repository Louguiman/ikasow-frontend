import React from 'react';
import LeadCard, { LeadProps } from './LeadCard';
import { Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LeadsListProps {
  leads: LeadProps[];
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const LeadsList: React.FC<LeadsListProps> = ({
  leads,
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (leads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Users className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900">Aucun lead trouvé</h3>
        <p className="mt-1 text-sm text-gray-500">
          Les leads générés depuis le portail public apparaîtront ici.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {leads.map((lead) => (
          <LeadCard key={lead.id} lead={lead} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Précédent
          </Button>
          <span className="text-sm text-gray-600">
            Page {currentPage} sur {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Suivant
          </Button>
        </div>
      )}
    </div>
  );
};

export default LeadsList;
