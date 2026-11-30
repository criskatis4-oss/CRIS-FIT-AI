import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
const configurationErrors = [];

if (!supabaseUrl) {
  configurationErrors.push("VITE_SUPABASE_URL is missing.");
} else {
  try {
    const url = new URL(supabaseUrl);
    if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash) {
      configurationErrors.push("VITE_SUPABASE_URL must be an HTTPS project URL without a path, query, or fragment.");
    }
  } catch {
    configurationErrors.push("VITE_SUPABASE_URL must be a valid HTTPS project URL.");
  }
}

function isPublicAnonKey(key) {
  if (key.startsWith("sb_publishable_")) return true;

  const payload = key.split(".")[1];
  if (!payload) return false;

  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64)).role === "anon";
  } catch {
    return false;
  }
}

if (!supabaseAnonKey) {
  configurationErrors.push("VITE_SUPABASE_ANON_KEY is missing.");
} else if (!isPublicAnonKey(supabaseAnonKey)) {
  configurationErrors.push("VITE_SUPABASE_ANON_KEY must be a Supabase publishable or anon key; secret/service-role keys are not allowed in frontend code.");
}

export const supabaseConfigError = configurationErrors.join(" ");
export const supabase = supabaseConfigError
  ? null
  : createClient(supabaseUrl, supabaseAnonKey);
