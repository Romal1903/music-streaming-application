const BASE_URL = "http://localhost:8080/api";

export async function backendLogin(email: string) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  });

  if (!res.ok) throw new Error("Backend login failed");

  const data = await res.json();

  localStorage.setItem("token", data.token);
  localStorage.setItem("userId", data.userId);
}