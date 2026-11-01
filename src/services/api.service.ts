// src/services/api.service.ts
const API_URL = import.meta.env.VITE_API_URL;

export type ApiError = Error & {
  status?: number;
};

function createApiError(
  status: number,
  message: string,
): ApiError {
  const error = new Error(message) as ApiError;
  error.status = status;
  return error;
}

async function request<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const token = localStorage.getItem("access_token");

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
        ...(options?.headers ?? {}),
      },
    },
  );

  let data: unknown = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const ehRotaLogin = endpoint.includes('/login') || endpoint.includes('/auth');

    // 🛡️ Se for 401 fora do login, limpa os dados e avisa a aplicação SEM dar reload
    if (response.status === 401 && !ehRotaLogin) {
      localStorage.removeItem("access_token");
      sessionStorage.removeItem("personagem_id");
      sessionStorage.removeItem("codigo_avatar");
      
      // Dispara um evento global para o App.tsx capturar e mostrar o Toast
      window.dispatchEvent(new Event("sessao_expirada"));
    }

    const detail =
      typeof data === "object" &&
      data !== null &&
      "detail" in data
        ? String(
            (
              data as {
                detail: unknown;
              }
            ).detail,
          )
        : "Erro inesperado";

    throw createApiError(
      response.status,
      detail,
    );
  }

  return data as T;
}

export const api = {
  get<T>(endpoint: string) {
    return request<T>(endpoint);
  },
  post<T>(endpoint: string, body?: unknown) {
    return request<T>(endpoint, {
      method: "POST",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  },
  put<T>(endpoint: string, body?: unknown) {
    return request<T>(endpoint, {
      method: "PUT",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  },
  patch<T>(endpoint: string, body?: unknown) {
    return request<T>(endpoint, {
      method: "PATCH",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  },
  delete<T>(endpoint: string) {
    return request<T>(endpoint, {
      method: "DELETE",
    });
  },
  async checkStatus(): Promise<boolean> {
    try {
      // Faz uma requisição leve para a raiz da API ou endpoint de status
      const response = await fetch(`${API_URL}/`, { method: "GET" });
      return response.ok;
    } catch {
      return false;
    }
  },
};