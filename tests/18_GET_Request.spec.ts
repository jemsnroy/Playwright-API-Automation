import { test } from "@playwright/test";
import { CustomLogger } from "../utils/customLogger";
import{expect} from "../utils/custom-expect"

test("GET request for tags", async ({ request }) => {
  const response = await request.get(
    "https://conduit-api.bondaracademy.com/api/tags",
  );
  console.log(response);

  const responseJSON = await response.json();
  console.log("Response body: ", responseJSON);

  expect(response.status()).toEqual(200);
  expect(responseJSON.tags[0]).toEqual("Test");
  expect(responseJSON.tags.length).toBeLessThanOrEqual(10);
  console.log("Length of a tags array: ", responseJSON.tags.length);
});

test("GET request for articles", async ({ request }) => {
  const response = await request.get(
    "https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0",
  );
  const statusCode: number = response.status();
  console.log("Response status code:", statusCode);
  expect(statusCode).shouldEqual(200);

  const responseJSON = await response.json();
  console.log("Response body:", responseJSON);
  expect(responseJSON.articles.length).toBe(10);
  expect(responseJSON.articlesCount).toEqual(10);
});

test("logger test", ({}) => {
  const logger = new CustomLogger();
  logger.requestLogger(
    "POST",
    "https://WWW.demoTest.com",
    { authentication: "Bearer token" },
    { foo: "bar" },
  );
  logger.responseLogger(200, { foo: "bar" });
  const logs = logger.getRecentLogs();
  console.log(logs);
});
