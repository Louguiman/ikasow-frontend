import { Helmet } from "react-helmet-async";
import PublicLayout from "@/components/layout/PublicLayout";

const PublicAbout = () => {
  return (
    <PublicLayout>
      <Helmet>
        <title>About Us - Property Portal</title>
        <meta name="description" content="Learn more about our agency and services" />
      </Helmet>
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold">About Us</h1>
        <p className="mt-4 text-gray-600">Learn more about our agency</p>
      </div>
    </PublicLayout>
  );
};

export default PublicAbout;
