import axios from "axios";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const api = axios.create({
  baseURL: `${BASE}/api/compliance`,
  headers: { "Content-Type": "application/json" },
  timeout: 20_000,
});

export const getStreamUrl = (scanId: string) =>
  `${BASE}/api/compliance/scans/${scanId}/stream`;