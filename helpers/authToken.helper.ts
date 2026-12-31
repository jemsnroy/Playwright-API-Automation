import { CustomLogger } from "../utils/customLogger";
import { RequestHandler } from "../utils/requestHandler";
import { AuthService } from "../services/auth.service";
import { config } from "../test.config";
import { request } from "@playwright/test";

export async function generateToken(email: string, pass: string) {
  const logger = new CustomLogger();
  const context = await request.newContext();
  const api = new RequestHandler(context, config.baseURL, logger);
  const authService = new AuthService(api);

  try {
    const res = await authService.login(email, pass);

    console.log("Response Body:", res);
    return "Token " + res.user.token;
  } catch (error: any) {
    Error.captureStackTrace(error, generateToken);
    throw error;
  } finally {
    await context.dispose();
  }
}
