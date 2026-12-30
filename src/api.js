import bundledMovies from "../data/movies.json";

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
  try {
    const data = await request("/api/movies");
    return data.movies || [];
  } catch (err) {
    // On static hosts like Vercel (no Express server), fall back to the bundled data/movies.json snapshot
    if (err.status === 404 || err.status === 405 || err.name === "TypeError") {
      return Array.isArray(bundledMovies) ? bundledMovies : [];
    }
    throw err;
  }
}

export async function fetchMovie(id) {
  try {
    const data = await request(`/api/movies/${encodeURIComponent(id)}`);
    return data.movie;
  } catch (err) {
    if (err.status === 404 || err.status === 405 || err.name === "TypeError") {
      return (Array.isArray(bundledMovies) ? bundledMovies : []).find(
        (m) => m.id === id
      );
    }
    throw err;
  }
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
