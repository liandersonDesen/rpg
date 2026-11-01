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
    // 🛡️ TRATAMENTO GLOBAL PARA SESSÃO EXPIRADA OU INVÁLIDA (401)
    if (response.status === 401) {
      localStorage.removeItem("access_token");
      sessionStorage.removeItem("personagem_id");
      sessionStorage.removeItem("codigo_avatar");
      window.location.reload(); // Força o reload para voltar direto à tela de login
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

  post<T>(
    endpoint: string,
    body?: unknown,
  ) {
    return request<T>(endpoint, {
      method: "POST",
      body:
        body !== undefined
          ? JSON.stringify(body)
          : undefined,
    });
  },

  put<T>(
    endpoint: string,
    body?: unknown,
  ) {
    return request<T>(endpoint, {
      method: "PUT",
      body:
        body !== undefined
          ? JSON.stringify(body)
          : undefined,
    });
  },

  patch<T>(
    endpoint: string,
    body?: unknown,
  ) {
    return request<T>(endpoint, {
      method: "PATCH",
      body:
        body !== undefined
          ? JSON.stringify(body)
          : undefined,
    });
  },

  delete<T>(endpoint: string) {
    return request<T>(endpoint, {
      method: "DELETE",
    });
  },
};