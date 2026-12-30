async function request(url, options = {}) {
  const res = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export async function fetchMovies() {
  const data = await request("/api/movies");
  return data.movies || [];
}

export async function fetchMovie(id) {
  const data = await request(`/api/movies/${encodeURIComponent(id)}`);
  return data.movie;
}

export async function checkAdminSession() {
  return request("/api/admin/session");
}

export async function loginAdmin(password) {
  return request("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ password }),
  });
}

export async function logoutAdmin() {
  return request("/api/admin/logout", {
    method: "POST",
  });
}

export async function createMovie(payload) {
  const data = await request("/api/admin/movies", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.movie;
}

export async function updateMovie(id, payload) {
  const data = await request(`/api/admin/movies/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return data.movie;
}

export async function deleteMovie(id) {
  return request(`/api/admin/movies/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
