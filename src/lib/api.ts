const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(
  /\/+$/,
  "",
);

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set("Content-Type", "application/json");

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(
      "Cannot reach the backend. Start it with `npm run backend:dev`.",
      0,
    );
  }

  const data = (await response.json().catch(() => ({}))) as {
    error?: unknown;
  };

  if (!response.ok) {
    throw new ApiError(
      typeof data.error === "string"
        ? data.error
        : `Request failed (${response.status})`,
      response.status,
    );
  }

  return data as T;
}

export type LoginResult = {
  token: string;
  user: { username: string };
  solved: string[];
  storage?: string;
};

export function login(username: string, password: string): Promise<LoginResult> {
  return request<LoginResult>("/api/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function fetchProgress(
  token: string,
): Promise<{ solved: string[]; storage?: string }> {
  return request<{ solved: string[]; storage?: string }>("/api/progress", {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function saveProgress(
  token: string,
  solved: string[],
): Promise<{ ok: boolean; count: number }> {
  return request<{ ok: boolean; count: number }>("/api/progress", {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ solved }),
  });
}
