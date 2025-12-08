import React from "react";
import "./styles/layout.css";
import {
  Building2,
  Compass,
  Upload,
  QrCode,
  Shield,
} from "lucide-react";

type Props = {
  page: "home" | "pricing" | "upload" | "editor" | "qr" | "dashboard" | "navigate";
  children: React.ReactNode;
};

export default function FrontendShell({ page, children }: Props) {
  const titleMap: Record<string, string> = {
    home: "Welcome to HospiNav",
    pricing: "Choose Your Plan",
    upload: "Upload Hospital Map",
    editor: "Edit Map",
    qr: "Generate QR Codes",
    dashboard: "Admin Dashboard",
    navigate: "Patient Navigation",
  };

  const iconMap: Record<string, JSX.Element> = {
    home: <Building2 size={32} />,
    pricing: <Shield size={32} />,
    upload: <Upload size={32} />,
    editor: <Compass size={32} />,
    qr: <QrCode size={32} />,
    dashboard: <Shield size={32} />,
    navigate: <Compass size={32} />,
  };

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="app-header">
        <div className="logo">HospiNav</div>
        <div className="page-title">
          {iconMap[page]}
          <span>{titleMap[page]}</span>
        </div>
      </header>

      {/* Content */}
      <main className="app-content">{children}</main>

      {/* Footer */}
      <footer className="app-footer">
        © 2025 HospiNav · Indoor Hospital Navigation
      </footer>
    </div>
  );
}

