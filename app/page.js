"use client";
import { useState } from "react";

export default function Home() {
  const [distance, setDistance] = useState(80);
  const baseFee = 15;
  const ratePerKm = 1.15;
  const total = (baseFee + distance * ratePerKm).toFixed(2);

  return (
    <main style={{ padding: "24px", fontFamily: "sans-serif", maxWidth: "480px", margin: "0 auto" }}>
      <h1>Same-Day Long-Distance Courier</h1>
      <p>Instant Quote Calculator</p>
      <div style={{ marginTop: "20px", padding: "16px", border: "1px solid #ddd", borderRadius: "8px" }}>
        <label style={{ display: "block", marginBottom: "8px" }}>
          Distance (km): <strong>{distance} km</strong>
        </label>
        <input
          type="range"
          min="20"
          max="400"
          value={distance}
          onChange={(e) => setDistance(Number(e.target.value))}
          style={{ width: "100%" }}
        />
        <h2 style={{ marginTop: "16px" }}>Estimated Price: €{total}</h2>
        <p style={{ color: "green", fontSize: "14px" }}>✓ Eligible for Same-Day Delivery</p>
      </div>
    </main>
  );
}
