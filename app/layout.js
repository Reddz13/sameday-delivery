export const metadata = {
  title: "SwiftHaul Ireland | Same-Day Long-Distance Courier",
  description: "Guaranteed same-day intercity courier dispatch across Ireland",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          backgroundColor: "#0a0a0a",
          color: "#f8fafc",
        }}
      >
        <header
          style={{
            backgroundColor: "#000000",
            borderBottom: "2px solid #f97316",
            color: "#ffffff",
            padding: "16px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <a
            href="/"
            style={{
              color: "#ffffff",
              textDecoration: "none",
              fontWeight: "800",
              fontSize: "19px",
              letterSpacing: "-0.5px",
            }}
          >
            SwiftHaul<span style={{ color: "#f97316" }}>.ie</span>
          </a>
          <nav style={{ display: "flex", gap: "14px", fontSize: "13px" }}>
            <a href="/" style={{ color: "#e5e5e5", textDecoration: "none", fontWeight: "600" }}>
              Book
            </a>
            <a href="/driver" style={{ color: "#f97316", textDecoration: "none", fontWeight: "700" }}>
              Driver App
            </a>
            <a href="/admin" style={{ color: "#fb923c", textDecoration: "none", fontWeight: "700" }}>
              Admin
            </a>
          </nav>
        </header>
        <div style={{ maxWidth: "540px", margin: "0 auto", padding: "20px 16px" }}>
          {children}
        </div>
      </body>
    </html>
  );
}

