import { CustomLogger } from "../utils/customLogger";
import { RequestHandler } from "../utils/requestHandler";
import { config } from "../test.config";
import { request } from "@playwright/test";

export async function generateToken(email: string, pass: string) {
  const logger = new CustomLogger();
  const context = await request.newContext();
  const api = new RequestHandler(context, config.baseURL, logger);

  try {
    const res = await api
      .path("/users/login")
      .headers({ "Content-Type": "application/json" })
      .body({
        user: {
          email: email,
          password: pass,
        },
      })
      .postRequest(200);

    console.log("Response Body:", res);
    return "Token " + res.user.token;
  } catch (error: any) {
    Error.captureStackTrace(error, generateToken);
    throw error;
  } finally {
    await context.dispose();
  }
}
