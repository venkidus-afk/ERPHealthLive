import './globals.css';

export const metadata = {
  title: 'CloudReady ERP Validation',
  description: 'Executive ERP cloud readiness validation'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen text-slate-100">
        <div className="cr-backdrop" />
        <div className="cr-vignette" />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}