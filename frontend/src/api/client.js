const RAW_API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";
const API_ROOT_URL = RAW_API_BASE_URL.replace(/\/+$/, "");
const API_BASE_URL = API_ROOT_URL.endsWith("/api") ? API_ROOT_URL : `${API_ROOT_URL}/api`;

async function request(path, options = {}) {
  const { timeoutMs = 6000, ...fetchOptions } = options;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(fetchOptions.headers ?? {}),
      },
      ...fetchOptions,
      signal: controller.signal,
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(detail || `Request failed with status ${response.status}`);
    }

    return response.json();
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error(`Request timed out after ${timeoutMs}ms`);
    }

    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function listBusinesses() {
  return request("/businesses");
}

export function healthCheck() {
  return request("/health", { timeoutMs: 2500 });
}

export function getBusiness(businessId) {
  return request(`/businesses/${businessId}`);
}

export function sendChatMessage(payload) {
  return request("/chat", {
    method: "POST",
    body: JSON.stringify(payload),
    timeoutMs: 45000,
  });
}

export function resetSession(sessionId) {
  return request(`/sessions/${sessionId}/reset`, {
    method: "POST",
  });
}
