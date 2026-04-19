import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TwinCausal | Federated Digital Twin Health AI",
  description:
    "Federated time-series digital twins for disease risk prediction, lifestyle causal inference, and counterfactual health simulation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
