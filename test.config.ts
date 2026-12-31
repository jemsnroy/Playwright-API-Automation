import dotenv from "dotenv";

dotenv.config();

type Environment = "DEV" | "SIT" | "PROD";

const env = (process.env.TEST_ENV || "DEV").toUpperCase() as Environment;

console.log("Test environment is:", env);

function requiredEnvVar(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.warn(
      `Warning: environment variable "${name}" is not set. ` +
        `Copy .env.example to .env (locally) or configure CI secrets.`,
    );
  }
  return value ?? "";
}

const envConfigMap: Record<Environment, { baseURL: string; email: string; password: string }> = {
  DEV: {
    baseURL: requiredEnvVar("DEV_BASE_URL"),
    email: requiredEnvVar("DEV_EMAIL"),
    password: requiredEnvVar("DEV_PASSWORD"),
  },
  SIT: {
    baseURL: requiredEnvVar("SIT_BASE_URL"),
    email: requiredEnvVar("SIT_EMAIL"),
    password: requiredEnvVar("SIT_PASSWORD"),
  },
  PROD: {
    baseURL: requiredEnvVar("PROD_BASE_URL"),
    email: requiredEnvVar("PROD_EMAIL"),
    password: requiredEnvVar("PROD_PASSWORD"),
  },
};

const config = envConfigMap[env] ?? envConfigMap.DEV;

export { config };
