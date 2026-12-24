import { test as base } from "@playwright/test";
import { RequestHandler } from "../utils/requestHandler";
import { CustomLogger } from "../utils/customLogger";
import {setCustomLogger} from "./custome-expect"

export type TestOPtions = {
  api: RequestHandler;
};

export const test = base.extend<TestOPtions>({
  api: async ({ request }, use) => {
    const logger = new CustomLogger();
    setCustomLogger(logger);
    const requestHandler = new RequestHandler(
      request,
      "https://conduit-api.bondaracademy.com/api",
      logger,
    );
    await use(requestHandler);
  },
});
