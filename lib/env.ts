function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Add it to .env.local for development or Vercel dashboard for production.`,
    );
  }
  return value;
}

export const env = {
  ANTHROPIC_API_KEY: requireEnv("ANTHROPIC_API_KEY"),
  SUPABASE_URL: requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
  SUPABASE_ANON_KEY: requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  SUPABASE_SERVICE_ROLE_KEY: requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
  MESHY_API_KEY: requireEnv("NEXT_PUBLIC_MESHY_API_KEY"),
};
