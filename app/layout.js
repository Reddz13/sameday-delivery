export const metadata = {
  title: "Same-Day Long-Distance Courier",
  description: "Instant quote and same-day delivery dispatch",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
