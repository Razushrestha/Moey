import Link from "next/link";

export default function RootNotFound() {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "Georgia, serif",
          background: "#efeee9",
          color: "#2e6464",
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <main style={{ maxWidth: "36rem", padding: "2rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: 500 }}>Page not found</h1>
          <p>This address does not match any page.</p>
          <p>
            <Link href="/en">Back to the homepage</Link>
          </p>
        </main>
      </body>
    </html>
  );
}
