import { test as base, APIRequestContext } from "@playwright/test";
import { RequestHandler } from "../utils/requestHandler";


export type TestOPtions = {
    api: RequestHandler;
}

export const test = base.extend<TestOPtions>({
  api: async({request}, use) => {
    const requestHandler = new RequestHandler(request,"https://conduit-api.bondaracademy.com/api");
    await use(requestHandler);
  },
});
