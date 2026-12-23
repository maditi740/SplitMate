// Change this one line if your backend runs on a different port
const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    credentials: "include", // sends and saves the login cookie
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  let data = {};
  try { data = await res.json(); } catch { /* empty body */ }

  // 401 on a normal page means "not logged in", so go to the login page
  if (res.status === 401 && !path.startsWith("/user/")) {
    window.location.href = "/login";
    throw new Error("Please log in");
  }

  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

export const get = (path) => request(path);
export const post = (path, body) =>
  request(path, { method: "POST", body: JSON.stringify(body) });

// Money helpers: the backend stores paise, the screen shows rupees
export const toRupees = (paise) =>
  "₹" + (paise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const toPaise = (rupees) => Math.round(Number(rupees) * 100);