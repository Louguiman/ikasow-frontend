import { Helmet } from "react-helmet-async";
import PublicLayout from "@/components/layout/PublicLayout";
import PublicPropertyList from "@/components/property/PublicPropertyList";

const PublicProperties = () => {
  return (
    <PublicLayout>
      <Helmet>
        <title>Properties - Browse Available Listings</title>
        <meta name="description" content="Browse all available properties for sale and rent" />
      </Helmet>
      <PublicPropertyList />
    </PublicLayout>
  );
};

export default PublicProperties;
