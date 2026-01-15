import { Helmet } from "react-helmet-async";
import PublicLayout from "@/components/layout/PublicLayout";

const PublicContact = () => {
  return (
    <PublicLayout>
      <Helmet>
        <title>Contact Us - Property Portal</title>
        <meta name="description" content="Get in touch with our agency" />
      </Helmet>
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold">Contact Us</h1>
        <p className="mt-4 text-gray-600">Get in touch with our team</p>
      </div>
    </PublicLayout>
  );
};

export default PublicContact;
