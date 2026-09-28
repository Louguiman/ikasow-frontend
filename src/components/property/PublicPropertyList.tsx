import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, Loader2, Search } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useGetPublicPropertiesQuery, PropertyFilters } from "@/store/api/publicApi";
import PublicPropertyCard from "./PublicPropertyCard";
import PropertySearchFilters from "./PropertySearchFilters";

const PublicPropertyList = () => {
  const [searchParams] = useSearchParams();
  
  // Initialize filters from URL search params
  const initialFilters: PropertyFilters = {
    page: 1,
    limit: 12,
    search: searchParams.get("search") || undefined,
  };
  
  const [filters, setFilters] = useState<PropertyFilters>(initialFilters);

  const { data, isLoading, error, refetch } = useGetPublicPropertiesQuery(filters);

  /**
   * There is deliberately no `useEffect(refetch, [filters])` here.
   *
   * `useGetPublicPropertiesQuery` re-subscribes whenever its argument changes,
   * so the effect fired a second request for filters that were already being
   * fetched, and `handleSearch` fired a third. `refetch` is only kept for the
   * explicit "retry" button on the error state.
   */
  const handleFilterChange = (newFilters: PropertyFilters) => {
    setFilters({
      ...newFilters,
      page: 1, // Reset to first page when filters change
    });
  };


  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
    // Scroll to top when page changes
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Generate pagination items
  const generatePaginationItems = () => {
    if (!data) return [];

    const { page, totalPages } = data;
    const items: (number | "ellipsis")[] = [];

    if (totalPages <= 7) {
      // Show all pages if 7 or fewer
      for (let i = 1; i <= totalPages; i++) {
        items.push(i);
      }
    } else {
      // Always show first page
      items.push(1);

      if (page > 3) {
        items.push("ellipsis");
      }

      // Show pages around current page
      const start = Math.max(2, page - 1);
      const end = Math.min(totalPages - 1, page + 1);

      for (let i = start; i <= end; i++) {
        items.push(i);
      }

      if (page < totalPages - 2) {
        items.push("ellipsis");
      }

      // Always show last page
      items.push(totalPages);
    }

    return items;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <aside className="lg:col-span-1">
          {/* No onSearch: every control in the panel writes straight into
              `filters`, so a submit button could only ever refetch what had
              already been requested. The Apply button was removed rather than
              left doing nothing. */}
          <PropertySearchFilters
            filters={filters}
            onFilterChange={handleFilterChange}
          />
        </aside>

        {/* Property List */}
        <main className="lg:col-span-3">
          {/* Results Header */}
          {data && !isLoading && (
            <div className="mb-6">
              <h1 className="text-2xl font-bold mb-2">
                {data.total === 0 ? "No Properties Found" : "Available Properties"}
              </h1>
              <p className="text-gray-600">
                {data.total > 0 && (
                  <>
                    Showing {(data.page - 1) * data.limit + 1} -{" "}
                    {Math.min(data.page * data.limit, data.total)} of {data.total} properties
                  </>
                )}
              </p>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
              <p className="text-gray-600">Loading properties...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                Failed to load properties. Please try again later.
              </AlertDescription>
            </Alert>
          )}

          {/* Empty State */}
          {data && data.total === 0 && !isLoading && (
            <div className="flex flex-col items-center justify-center py-12 bg-gray-50 rounded-lg">
              <Search className="h-16 w-16 text-gray-400 mb-4" />
              <h2 className="text-xl font-semibold mb-2">No properties found</h2>
              <p className="text-gray-600 text-center mb-4 max-w-md">
                We couldn't find any properties matching your criteria. Try adjusting your filters
                or search terms.
              </p>
              <Button
                onClick={() => {
                  setFilters({ page: 1, limit: 12 });
                  refetch();
                }}
                variant="outline"
              >
                Clear all filters
              </Button>
            </div>
          )}

          {/* Property Grid */}
          {data && data.data.length > 0 && !isLoading && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
                {data.data.map((property) => (
                  <PublicPropertyCard key={property.id} property={property} />
                ))}
              </div>

              {/* Pagination */}
              {data.totalPages > 1 && (
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => data.page > 1 && handlePageChange(data.page - 1)}
                        className={
                          data.page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"
                        }
                      />
                    </PaginationItem>

                    {generatePaginationItems().map((item, index) => (
                      <PaginationItem key={index}>
                        {item === "ellipsis" ? (
                          <PaginationEllipsis />
                        ) : (
                          <PaginationLink
                            onClick={() => handlePageChange(item)}
                            isActive={data.page === item}
                            className="cursor-pointer"
                          >
                            {item}
                          </PaginationLink>
                        )}
                      </PaginationItem>
                    ))}

                    <PaginationItem>
                      <PaginationNext
                        onClick={() =>
                          data.page < data.totalPages && handlePageChange(data.page + 1)
                        }
                        className={
                          data.page === data.totalPages
                            ? "pointer-events-none opacity-50"
                            : "cursor-pointer"
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default PublicPropertyList;
