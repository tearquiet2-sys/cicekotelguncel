import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { reservationAPI } from "../store/api";
import "../styles/admin.css";

const Admin = () => {
  const navigate = useNavigate();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Admin giriş kontrolü
  useEffect(() => {
    const isLoggedIn = sessionStorage.getItem("admin_logged");
    if (!isLoggedIn) {
      navigate("/login");
    }
  }, [navigate]);

  // Verileri yükle (şimdilik admin listeleme devre dışı)
  useEffect(() => {
    setLoading(false);
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      setReservations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bu rezervasyonu silmek istediğinizden emin misiniz?")) {
      try {
        await reservationAPI.deleteReservation(id);
        setReservations(reservations.filter((res) => res.id !== id));
        alert("Rezervasyon silindi!");
      } catch (error) {
        console.error("Silme hatası:", error);
        alert("Rezervasyon silinirken hata oluştu!");
      }
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("admin_logged");
    sessionStorage.removeItem("admin_username");
    navigate("/login");
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "confirmed":
        return "🔴";
      case "pending":
        return "🟡";
      case "cancelled":
        return "⚫";
      default:
        return "🟡";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "confirmed":
        return "Onaylandı";
      case "pending":
        return "Beklemede";
      case "cancelled":
        return "İptal";
      default:
        return "Beklemede";
    }
  };

  if (loading) {
    return (
      <div className="admin-panel">
        <div className="admin-header">
          <h1>Admin Paneli</h1>
        </div>
        <div style={{ textAlign: "center", padding: "50px" }}>
          <p>Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h1>Admin Paneli</h1>
        <div className="admin-actions">
          <button onClick={handleRefresh} className="action-btn refresh-btn">
            🔄 Yenile
          </button>
          <button onClick={handleLogout} className="action-btn logout-btn">
            🚪 Çıkış
          </button>
        </div>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <p>Toplam Rezervasyon: {reservations.length}</p>
      </div>

      <table className="reservation-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Müşteri Adı</th>
            <th>E-posta</th>
            <th>Giriş Tarihi</th>
            <th>Çıkış Tarihi</th>
            <th>Misafir Sayısı</th>
            <th>Oda Tipi</th>
            <th>Durum</th>
            <th>Kayıt Tarihi</th>
            <th>İşlem</th>
          </tr>
        </thead>
        <tbody>
          {reservations.length === 0 ? (
            <tr>
              <td colSpan="10" style={{ textAlign: "center", padding: "20px" }}>
                Henüz rezervasyon bulunmuyor.
              </td>
            </tr>
          ) : (
            reservations.map((res) => (
              <tr key={res.id}>
                <td>{res.id}</td>
                <td>{res.name}</td>
                <td>{res.email}</td>
                <td>{res.checkin}</td>
                <td>{res.checkout}</td>
                <td>{res.guests}</td>
                <td>
                  {res.room_type === "normal"
                    ? "Normal"
                    : res.room_type === "aile"
                    ? "Aile Odası"
                    : res.room_type === "suit"
                    ? "Suit"
                    : res.room_type}
                </td>
                <td>
                  <div className="status-container">
                    <span className="status-icon">
                      {getStatusIcon(res.status)}
                    </span>
                    <span className="status-text" data-status={res.status}>
                      {getStatusText(res.status)}
                    </span>
                  </div>
                </td>
                <td>{new Date(res.created_at).toLocaleDateString("tr-TR")}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      onClick={() => handleDelete(res.id)}
                      className="action-btn delete-btn"
                      title="Sil"
                    >
                      🗑️ Sil
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Admin;
