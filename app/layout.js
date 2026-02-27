import "./globals.css";

export const metadata = {
  title: "CloudReady ERP Validation",
  description: "ERP readiness validation",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}