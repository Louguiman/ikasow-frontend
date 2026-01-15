import { ReactNode } from "react";
import PublicHeader from "./PublicHeader";
import PublicFooter from "./PublicFooter";

interface PublicLayoutProps {
  children: ReactNode;
  agencyName?: string;
  agencyLogo?: string;
  agencyEmail?: string;
  agencyPhone?: string;
  agencyAddress?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

const PublicLayout = ({
  children,
  agencyName,
  agencyLogo,
  agencyEmail,
  agencyPhone,
  agencyAddress,
  primaryColor = "#1a2b4b",
  secondaryColor = "#c5a059",
}: PublicLayoutProps) => {
  return (
    <div
      className="flex flex-col min-h-screen"
      style={{
        ["--ikasow-blue" as any]: primaryColor,
        ["--ikasow-gold" as any]: secondaryColor,
      }}
    >
      <PublicHeader agencyName={agencyName} agencyLogo={agencyLogo} />
      <main className="flex-grow">{children}</main>
      <PublicFooter
        agencyName={agencyName}
        agencyEmail={agencyEmail}
        agencyPhone={agencyPhone}
        agencyAddress={agencyAddress}
      />
    </div>
  );
};

export default PublicLayout;
