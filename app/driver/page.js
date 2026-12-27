
"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function DriverApp() {
  const [orders, setOrders] = useState([]);
  const [driverName, setDriverName] = useState("");

  async function fetchOrders() {
    const { data } = await supabase
      .from("orders")
      .select("*")
      .neq("status", "cancelled")
      .order("created_at", { ascending: false });
    if (data) setOrders(data);
  }

  useEffect(() => {
    fetchOrders();
    const channel = supabase
      .channel("driver-orders")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, fetchOrders)
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, []);

  async function updateStatus(id, newStatus) {
    if (!driverName.trim()) {
      alert("Please enter your driver name at the top first.");
      return;
    }
    await supabase.from("orders").update({ status: newStatus, driver_name: driverName }).eq("id", id);
    fetchOrders();
  }

  return (
    <div>
      <h1 style={{ fontSize: "22px", margin: "0 0 6px 0", color: "#ffffff" }}>
        Driver <span style={{ color: "#f97316" }}>Dispatch Portal</span>
      </h1>
      <p style={{ color: "#a3a3a3", fontSize: "14px", margin: "0 0 16px 0" }}>
        Accept same-day intercity runs and update delivery milestones.
      </p>

      <div
        style={{
          backgroundColor: "#141414",
          padding: "14px",
          borderRadius: "10px",
          border: "1px solid #262626",
          marginBottom: "18px",
        }}
      >
        <label style={{ fontSize: "12px", fontWeight: "700", color: "#f97316" }}>ACTIVE DRIVER NAME</label>
        <input
          placeholder="Enter your name to claim jobs..."
          value={driverName}
          onChange={(e) => setDriverName(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginTop: "6px",
            borderRadius: "6px",
            border: "1px solid #404040",
            backgroundColor: "#0a0a0a",
            color: "#ffffff",
            boxSizing: "border-box",
          }}
        />
      </div>

      {orders.length === 0 ? (
        <p style={{ textAlign: "center", color: "#737373", padding: "30px" }}>No active orders right now.</p>
      ) : (
        orders.map((o) => {
          const driverPayout = (o.price_eur * 0.8).toFixed(2);
          return (
            <div
              key={o.id}
              style={{
                backgroundColor: "#141414",
                borderRadius: "12px",
                padding: "16px",
                marginBottom: "14px",
                border: "1px solid #262626",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <span style={{ fontWeight: "700", fontSize: "16px", color: "#ffffff" }}>
                  {o.pickup_city} → {o.dropoff_city}
                </span>
                <span
                  style={{
                    backgroundColor: "rgba(249, 115, 22, 0.15)",
                    border: "1px solid #f97316",
                    color: "#fb923c",
                    padding: "4px 8px",
                    borderRadius: "6px",
                    fontWeight: "800",
                    fontSize: "14px",
                  }}
                >
                  Earn €{driverPayout}
                </span>
              </div>
              <p style={{ fontSize: "13px", color: "#d4d4d4", margin: "4px 0" }}>
                <strong>Customer:</strong> {o.customer_name} ({o.customer_phone})
              </p>
              <p style={{ fontSize: "13px", color: "#d4d4d4", margin: "4px 0" }}>
                <strong>Details:</strong> {o.package_details}
              </p>
              <p style={{ fontSize: "12px", color: "#a3a3a3", margin: "8px 0" }}>
                Status: <strong style={{ textTransform: "uppercase", color: "#f97316" }}>{o.status}</strong>{" "}
                {o.driver_name ? `• Driver: ${o.driver_name}` : ""}
              </p>

              <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                {o.status === "pending" && (
                  <button
                    onClick={() => updateStatus(o.id, "accepted")}
                    style={{
                      flex: 1,
                      padding: "11px",
                      backgroundColor: "#f97316",
                      color: "#000000",
                      border: "none",
                      borderRadius: "8px",
                      fontWeight: "800",
                    }}
                  >
                    Accept Job
                  </button>
                )}
                {o.status === "accepted" && (
                  <button
                    onClick={() => updateStatus(o.id, "in_transit")}
                    style={{
                      flex: 1,
                      padding: "11px",
                      backgroundColor: "#ea580c",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "8px",
                      fontWeight: "700",
                    }}
                  >
                    Mark Picked Up
                  </button>
                )}
                {o.status === "in_transit" && (
                  <button
                    onClick={() => updateStatus(o.id, "delivered")}
                    style={{
                      flex: 1,
                      padding: "11px",
                      backgroundColor: "#16a34a",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "8px",
                      fontWeight: "700",
                    }}
                  >
                    Complete Delivery
                  </button>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
