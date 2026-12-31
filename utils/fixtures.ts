import { test as base } from "@playwright/test";
import { RequestHandler } from "../utils/requestHandler";
import { CustomLogger } from "../utils/customLogger";
import { setCustomLogger } from "./custom-expect";
import { config } from "../test.config";
import { generateToken } from "../helpers/authToken.helper";
import { ArticlesService } from "../services/articles.service";
import { TagsService } from "../services/tags.service";

export type TestFixture = {
  api: RequestHandler;
  config: typeof config;
  articlesApi: ArticlesService;
  tagsApi: TagsService;
};

export type WorkerFixture = {
  authToken: string;
};

export const test = base.extend<TestFixture, WorkerFixture>({
  authToken: [
    async ({}, use) => {
      const authToken = await generateToken(config.email, config.password);
      await use(authToken);
    },
    { scope: "worker" },
  ],

  api: [
    async ({ request, authToken }, use) => {
      const logger = new CustomLogger();
      setCustomLogger(logger);
      const requestHandler = new RequestHandler(request, config.baseURL, logger, authToken);
      await use(requestHandler);
    },
    { scope: "test" },
  ],

  config: async ({}, use) => {
    await use(config);
  },

  articlesApi: async ({ api }, use) => {
    await use(new ArticlesService(api));
  },

  tagsApi: async ({ api }, use) => {
    await use(new TagsService(api));
  },
});
