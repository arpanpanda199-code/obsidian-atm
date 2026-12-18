const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

const TOKEN_KEY = "obsidian_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const isForm = options.body instanceof URLSearchParams;

  if (options.body && !isForm) {
    headers["Content-Type"] = "application/json";
  }

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    const error = new Error("Cannot reach the server. Check that the backend is running.");
    error.status = 0;
    throw error;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    let detail = data?.detail;
    if (Array.isArray(detail)) {
      detail = detail.map((item) => item.msg).join(". ");
    }
    const error = new Error(detail || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  register: (payload) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),

  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: new URLSearchParams({ username: email, password }),
    }),

  me: () => request("/auth/me"),

  accounts: () => request("/accounts/my-accounts"),

  createAccount: () => request("/accounts/create", { method: "POST" }),

  deposit: (accountNumber, amount) =>
    request(`/accounts/${accountNumber}/deposit`, {
      method: "POST",
      body: JSON.stringify({ amount }),
    }),

  withdraw: (accountNumber, amount) =>
    request(`/accounts/${accountNumber}/withdraw`, {
      method: "POST",
      body: JSON.stringify({ amount }),
    }),

  transfer: (accountNumber, recipientAccountNumber, amount) =>
    request(`/accounts/${accountNumber}/transfer`, {
      method: "POST",
      body: JSON.stringify({ recipient_account_number: recipientAccountNumber, amount }),
    }),

  history: (accountNumber) => request(`/accounts/${accountNumber}/transactions`),
};
