import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getCertificate } from "../services/userData";

export default function Verify() {
  const { id } = useParams();
  const code = id.toUpperCase();
  const [cert, setCert] = useState(undefined);
  useEffect(() => {
    getCertificate(code).then(setCert).catch(() => setCert(null));
  }, [code]);
  return (
    <div className="container" style={{ padding: "3rem 0", textAlign: "center" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: "bold" }}>Certificate verification</h1>
      {cert === undefined ? (
        <p>Checking…</p>
      ) : cert ? (
        <div className="card" style={{ maxWidth: 480, margin: "1.5rem auto" }}>
          <p style={{ color: "#22c55e", fontWeight: "bold" }}>✔ Valid certificate</p>
          <p><b>{cert.name}</b> completed <b>{cert.course}</b></p>
          <p>Issued {new Date(cert.date).toLocaleDateString()} · ID {code}</p>
        </div>
      ) : (
        <p style={{ margin: "1.5rem 0" }}>No certificate found with ID {code}.</p>
      )}
      <Link to="/courses">Browse courses</Link>
    </div>
  );
}
