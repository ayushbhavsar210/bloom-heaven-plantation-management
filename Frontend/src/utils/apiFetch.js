import {
    clearSessionTokens,
    getSessionAccessToken,
    getSessionRefreshToken,
    setSessionTokens,
} from "./authSession";

const API_BASE = "http://localhost:5000";

export const apiFetch = async (url, options = {}) => {
    let accessToken = localStorage.getItem("accessToken") || getSessionAccessToken();
    const refreshToken = localStorage.getItem("refreshToken") || getSessionRefreshToken();
    const isFormData = options?.body instanceof FormData;

    const headers = {
        ...(options.headers || {})
    };

    // Let browser set multipart boundary automatically for FormData uploads.
    if (!isFormData && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
    }

    if (accessToken) {
        headers["Authorization"] = `Bearer ${accessToken}`;
    }

    let response = await fetch(`${API_BASE}${url}`, {
        ...options,
        headers
    });

    // If token expired
    if (response.status === 401 && refreshToken) {
        try {
            const refreshRes = await fetch(`${API_BASE}/api/refresh-token`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ refreshToken })
            });

            const refreshData = await refreshRes.json();

            if (refreshData.success) {
                const newAccessToken = refreshData.accessToken;

                // Save new token
                localStorage.setItem("accessToken", newAccessToken);
                setSessionTokens({ accessToken: newAccessToken, refreshToken });

                // Retry original request
                headers["Authorization"] = `Bearer ${newAccessToken}`;

                response = await fetch(`${API_BASE}${url}`, {
                    ...options,
                    headers
                });

                return response;
            }
        } catch (err) {
            localStorage.clear();
            clearSessionTokens();
            window.location.href = "/login";
            return;
        }

        // If refresh token invalid → logout
        localStorage.clear();
        clearSessionTokens();
        window.location.href = "/login";
        return;
    }

    return response;
};