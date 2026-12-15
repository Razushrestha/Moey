import Link from "next/link";

export default function RootNotFound() {
  return (
    <html lang="fr">
      <body
        style={{
          fontFamily: "Georgia, serif",
          background: "#f6f1e7",
          color: "#1c1915",
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <main style={{ maxWidth: "36rem", padding: "2rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: 500 }}>Page introuvable</h1>
          <p>Cette adresse ne correspond à aucune page.</p>
          <p>
            <Link href="/fr">Retour à l&apos;accueil</Link>
          </p>
        </main>
      </body>
    </html>
  );
}
