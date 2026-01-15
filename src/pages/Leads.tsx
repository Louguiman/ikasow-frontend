import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import LeadsList from '@/components/leads/LeadsList';
import { Loader2, Users } from 'lucide-react';
import { useGetLeadsQuery } from '@/store/api/adminApi';

const LeadsPage: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 12;

  const {
    data: leadsData,
    isLoading,
    error,
  } = useGetLeadsQuery({ page: currentPage, limit });

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const totalPages = leadsData
    ? Math.ceil(leadsData.total / leadsData.limit)
    : 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Leads</h1>
            <p className="text-gray-600 mt-1">
              Gérez les demandes de contact depuis le portail public
            </p>
          </div>
          {leadsData && leadsData.total > 0 && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Users className="h-4 w-4" />
              <span>{leadsData.total} lead(s) au total</span>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-ikasow-blue" />
            <span className="ml-2 text-ikasow-blue">
              Chargement des leads...
            </span>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-700 p-4 rounded-md">
            Une erreur est survenue lors du chargement des leads. Veuillez
            réessayer ultérieurement.
          </div>
        ) : (
          <LeadsList
            leads={leadsData?.data || []}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default LeadsPage;
