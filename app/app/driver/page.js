"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function DriverApp() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState("");
  const [vehicleType, setVehicleType] = useState("Small Van (Caddy/Berlingo)");
  const [accountHolder, setAccountHolder] = useState("");
  const [iban, setIban] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [licenceFile, setLicenceFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function initDriver() {
    const { data: authData } = await supabase.auth.getUser();
    if (!authData?.user) {
      setLoading(false);
      return;
    }
    setUser(authData.user);

    const { data: prof } = await supabase
      .from("users_profile")
      .select("*")
      .eq("id", authData.user.id)
      .single();

    if (prof) {
      setProfile(prof);
      if (prof.approval_status === "approved") {
        fetchOrders();
      }
    }
    setLoading(false);
  }

  async function fetchOrders() {
    const { data } = await supabase
      .from("orders")
      .select("*")
      .neq("status", "cancelled")
      .order("created_at", { ascending: false });
    if (data) setOrders(data);
  }

  useEffect(() => {
    initDriver();
  }, []);

  async function uploadFile(file, folder) {
    const ext = file.name.split(".").pop();
    const path = `${folder}/${user.id}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("driver-docs").upload(path, file);
    if (error) throw error;
    const { data } = supabase.storage.from("driver-docs").getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleSubmitApplication(e) {
    e.preventDefault();
    if (!avatarFile || !licenceFile) {
      alert("Please select both a Profile Picture and your Driving Licence photo.");
      return;
    }
    setSubmitting(true);
    try {
      const avatarUrl = await uploadFile(avatarFile, "avatars");
      const licenceUrl = await uploadFile(licenceFile, "licences");

      const { data, error } = await supabase
        .from("users_profile")
        .upsert({
          id: user.id,
          email_or_phone: user.email || user.phone,
          full_name: fullName,
          role: "driver",
          avatar_url: avatarUrl,
          licence_url: licenceUrl,
          vehicle_type: vehicleType,
          account_holder: accountHolder,
          iban: iban.toUpperCase(),
          approval_status: "pending",
        })
        .select()
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (err) {
      alert("Upload error: " + err.message);
    }
    setSubmitting(false);
  }

  async function updateOrderStatus(id, newStatus) {
    await supabase.from("orders").update({ status: newStatus, driver_name: profile.full_name }).eq("id", id);
    fetchOrders();
  }

  const cardStyle = { backgroundColor: "#141414", borderRadius: "12px", padding: "20px", border: "1px solid #262626" };
  const inputStyle = {
    width: "100%",
    padding: "11px",
    borderRadius: "8px",
    border: "1px solid #404040",
    backgroundColor: "#0a0a0a",
    color: "#ffffff",
    marginTop: "6px",
    marginBottom: "14px",
    boxSizing: "border-box",
  };

  if (loading) return <p style={{ color: "#a3a3a3" }}>Loading driver portal...</p>;

  if (!user) {
    return (
      <div style={{ ...cardStyle, textAlign: "center" }}>
        <h2 style={{ color: "#ffffff", marginTop: 0 }}>Driver Sign In Required</h2>
        <p style={{ color: "#a3a3a3", fontSize: "14px" }}>
          Sign in with your email or phone verification code to apply as a driver or view jobs.
        </p>
        <a
          href="/login"
          style={{
            display: "inline-block",
            marginTop: "10px",
            padding: "12px 24px",
            backgroundColor: "#f97316",
            color: "#000000",
            borderRadius: "8px",
            fontWeight: "800",
            textDecoration: "none",
          }}
        >
          Sign In / Sign Up
        </a>
      </div>
    );
  }

  if (!profile) {
    return (
      <div>
        <h1 style={{ fontSize: "22px", margin: "0 0 6px 0", color: "#ffffff" }}>
          Driver <span style={{ color: "#f97316" }}>Registration</span>
        </h1>
        <p style={{ color: "#a3a3a3", fontSize: "14px", marginBottom: "16px" }}>
          Complete your profile, driving licence, and bank payout details for Admin approval.
        </p>

        <form onSubmit={handleSubmitApplication} style={cardStyle}>
          <label style={{ fontSize: "13px", fontWeight: "600", color: "#d4d4d4" }}>Full Legal Name</label>
          <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Sean O'Connor" style={inputStyle} />

          <label style={{ fontSize: "13px", fontWeight: "600", color: "#d4d4d4" }}>Vehicle Type</label>
          <select value={vehicleType} onChange={(e) => setVehicleType(e.target.value)} style={inputStyle}>
            <option value="Car / Estate">Car / Estate</option>
            <option value="Small Van (Caddy/Berlingo)">Small Van (Caddy/Berlingo)</option>
            <option value="Medium Van (Transit/Transporter)">Medium Van (Transit/Transporter)</option>
            <option value="Luton / Box Van">Luton / Box Van</option>
          </select>

          <label style={{ fontSize: "13px", fontWeight: "600", color: "#f97316" }}>1. Profile Picture (Selfie)</label>
          <input required type="file" accept="image/*" onChange={(e) => setAvatarFile(e.target.files[0])} style={inputStyle} />

          <label style={{ fontSize: "13px", fontWeight: "600", color: "#f97316" }}>2. Driving Licence Photo (Front)</label>
          <input required type="file" accept="image/*" onChange={(e) => setLicenceFile(e.target.files[0])} style={inputStyle} />

          <label style={{ fontSize: "13px", fontWeight: "600", color: "#d4d4d4" }}>Bank Account Holder Name</label>
          <input required value={accountHolder} onChange={(e) => setAccountHolder(e.target.value)} placeholder="Name on bank account" style={inputStyle} />

          <label style={{ fontSize: "13px", fontWeight: "600", color: "#d4d4d4" }}>IBAN (For Driver Payouts)</label>
          <input required value={iban} onChange={(e) => setIban(e.target.value)} placeholder="IE29 AIBK 9311 5212 3456 78" style={inputStyle} />

          <button
            disabled={submitting}
            type="submit"
            style={{
              width: "100%",
              padding: "14px",
              backgroundColor: "#f97316",
              color: "#000000",
              border: "none",
              borderRadius: "8px",
              fontSize: "15px",
              fontWeight: "800",
            }}
          >
            {submitting ? "Uploading Documents..." : "Submit Application to Admin"}
          </button>
        </form>
      </div>
    );
  }

  if (profile.approval_status !== "approved") {
    return (
      <div style={{ ...cardStyle, textAlign: "center" }}>
        <img
          src={profile.avatar_url}
          alt="Driver"
          style={{ width: "76px", height: "76px", borderRadius: "50%", objectFit: "cover", border: "2px solid #f97316", marginBottom: "12px" }}
        />
        <h2 style={{ margin: "0 0 8px 0", color: "#ffffff" }}>
          Application Status: <span style={{ color: "#f97316", textTransform: "uppercase" }}>{profile.approval_status}</span>
        </h2>
        <p style={{ color: "#a3a3a3", fontSize: "14px" }}>
          Your details, driving licence, and payout IBAN have been sent to the Admin. Once approved, your live job board will unlock here.
        </p>
        <button
          onClick={initDriver}
          style={{
            marginTop: "14px",
            padding: "10px 18px",
            backgroundColor: "#262626",
            color: "#ffffff",
            border: "1px solid #f97316",
            borderRadius: "8px",
            fontWeight: "700",
          }}
        >
          Check Approval Status
        </button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "18px", backgroundColor: "#141414", padding: "12px", borderRadius: "10px", border: "1px solid #262626" }}>
        <img src={profile.avatar_url} alt="Profile" style={{ width: "48px", height: "48px", borderRadius: "50%", objectFit: "cover", border: "2px solid #f97316" }} />
        <div>
          <div style={{ fontWeight: "700", color: "#ffffff" }}>{profile.full_name} ✓</div>
          <div style={{ fontSize: "12px", color: "#f97316" }}>{profile.vehicle_type} • Approved Driver</div>
        </div>
      </div>

      {orders.length === 0 ? (
        <p style={{ textAlign: "center", color: "#737373", padding: "30px" }}>No active orders right now.</p>
      ) : (
        orders.map((o) => (
          <div key={o.id} style={{ ...cardStyle, marginBottom: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
              <span style={{ fontWeight: "700", color: "#ffffff" }}>{o.pickup_city} → {o.dropoff_city}</span>
              <span style={{ color: "#f97316", fontWeight: "800" }}>Earn €{(o.price_eur * 0.8).toFixed(2)}</span>
            </div>
            <p style={{ fontSize: "13px", color: "#d4d4d4", margin: "4px 0" }}><strong>Customer:</strong> {o.customer_name} ({o.customer_phone})</p>
            <p style={{ fontSize: "13px", color: "#d4d4d4", margin: "4px 0" }}><strong>Details:</strong> {o.package_details}</p>
            <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
              {o.status === "pending" && (
                <button onClick={() => updateOrderStatus(o.id, "accepted")} style={{ flex: 1, padding: "11px", backgroundColor: "#f97316", color: "#000", border: "none", borderRadius: "8px", fontWeight: "800" }}>
                  Accept Job
                </button>
              )}
              {o.status === "accepted" && (
                <button onClick={() => updateOrderStatus(o.id, "in_transit")} style={{ flex: 1, padding: "11px", backgroundColor: "#ea580c", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "700" }}>
                  Mark Picked Up
                </button>
              )}
              {o.status === "in_transit" && (
                <button onClick={() => updateOrderStatus(o.id, "delivered")} style={{ flex: 1, padding: "11px", backgroundColor: "#16a34a", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "700" }}>
                  Complete Delivery
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
