const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

// Token yönetimi
const getToken = () => localStorage.getItem("auth_token");
const setToken = (token) => localStorage.setItem("auth_token", token);
const removeToken = () => localStorage.removeItem("auth_token");

// API istekleri için yardımcı fonksiyon
const apiRequest = async (endpoint, options = {}) => {
	const headers = {
		"Content-Type": "application/json",
		...(options.headers || {}),
	};
	const token = getToken();
	if (token) headers["Authorization"] = `Bearer ${token}`;
	const res = await fetch(`${API_BASE_URL}${endpoint}`, {
		method: options.method || "GET",
		headers,
		body: options.body,
	});
	const isJson = res.headers.get("content-type")?.includes("application/json");
	const data = isJson ? await res.json() : null;
	if (!res.ok) {
		const msg = data?.message || `HTTP ${res.status}`;
		throw new Error(msg);
	}
	return data ?? { success: true };
};

// Authentication API'leri
export const authAPI = {
	// Giriş yapma
	login: async (username, password) => {
		const response = await apiRequest("/auth/login", {
			method: "POST",
			body: JSON.stringify({ username, password }),
		});
		if (response.token) {
			setToken(response.token);
		}
		return response;
	},

	// Kayıt olma
	register: async (username, email, password) => {
		const response = await apiRequest("/auth/register", {
			method: "POST",
			body: JSON.stringify({ username, email, password }),
		});
		if (response.token) {
			setToken(response.token);
		}
		return response;
	},

	// Kullanıcı bilgilerini getir
	getMe: async () => {
		return await apiRequest("/auth/me");
	},

	// Çıkış yapma
	logout: async () => {
		removeToken();
	},

	// Token kontrolü
	isAuthenticated: () => !!getToken(),
};

// Rezervasyon API'leri
export const reservationAPI = {
	// Yeni rezervasyon oluştur
	createReservation: async (reservationData) => {
		return await apiRequest("/reservations", {
			method: "POST",
			body: JSON.stringify(reservationData),
		});
	},

	// Rezervasyon güncelle
	updateReservation: async (id, updateData) => {
		return await apiRequest(`/reservations/${id}`, {
			method: "PUT",
			body: JSON.stringify(updateData),
		});
	},

	// Rezervasyon sil
	deleteReservation: async (id) => {
		return await apiRequest(`/reservations/${id}`, {
			method: "DELETE",
		});
	},

	// Kullanıcının rezervasyonlarını getir
	getUserReservations: async (userId) => {
		return await apiRequest(`/reservations/user/${userId}`);
	},
};

// Health check
export const healthCheck = async () => {
	return await apiRequest("/health");
};

export default {
	authAPI,
	reservationAPI,
	healthCheck,
};
