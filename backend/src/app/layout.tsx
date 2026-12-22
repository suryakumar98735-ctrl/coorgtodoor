export const metadata = {
  title: "Coorg To Door — Shared Backend API",
  description: "API-only backend service for Coorg To Door Storefront and Admin Dashboard.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, background: "#faf8f4", color: "#28221c" }}>
        {children}
      </body>
    </html>
  );
}
