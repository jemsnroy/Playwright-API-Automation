import { test } from "../utils/fixtures";
import { expect } from "../utils/custom-expect";
import { config } from "../test.config";
import { generateToken } from "../helpers/authToken.helper";
import { validateSchemas } from "../utils/schema-validator";
import { fakerEN } from "@faker-js/faker";
import articlePayload from "../request-objects/POST-article.json";
import { getNewRandomArticle } from "../utils/data-generator";
let authToken: string;

// test.beforeAll("Authentication token", async ({config }) => {
//   // const res = await api
//   //   .path("/users/login")
//   //   .headers({ "Content-Type": "application/json" })
//   //   .body({
//   //     user: {
//   //       email: config.email,
//   //       password: config.password,
//   //     },
//   //   })
//   //   .postRequest(200);

//   // console.log("Response Body:", res);
//   // // authToken = "Token " + res.user.token;
//   authToken = await generateToken(config.email, config.password);
// });

test("GET request for tags", async ({ api }) => {
  const res = await api
    // .url("https://conduit-api.bondaracademy.com/api")  // It will pick default URL because we didn't provide it explicitly.
    .path("/tags")
    .getRequest(200);
  await expect(res).shouldMatchSchema("tags", "GET_Tags", true);
  expect(res.tags[0]).shouldBe("Test");
});

test("GET reqeust for articles", async ({ api }) => {
  const res = await api
    .path("/articles")
    .params({ limit: 10, offset: 0 })
    .getRequest(200);
  await expect(res).shouldMatchSchema("articles", "GET_articles", true);

  // console.log("Response Body:", res);

  const res2 = await api
    // .url("https://conduit-api.bondaracademy.com/api")  // It will pick default URL because we didn't provide it explicitly.
    .path("/tags")
    .getRequest(200);
  await expect(res2).shouldMatchSchema("tags", "GET_Tags", true);

  expect(res2.tags[0]).shouldBe("Test");
});

test("CREATE and DELETE article", async ({ api }) => {
  /**
   *  CREATE AN ARTICLE:
   */
  // const articleRequest = JSON.parse(JSON.stringify(articlePayload));
  // articleRequest.article.title = fakerEN.lorem.sentence(5);

  const articleRequest = getNewRandomArticle();
  const res = await api.path("/articles").body(articleRequest).postRequest(201);
  await expect(res).shouldMatchSchema("articles", "POST_articles", true);
  const testID = res.article.slug;

  // Let's update the content of newly updated article:
  const resArticleUpdate = await api
    .path(`/articles/${testID}`)
    .body(articleRequest)
    .putRequest(200);
  await expect(resArticleUpdate).shouldMatchSchema("articles", "PUT_articles", true);

  // Updating the title changes the slug, so use the updated slug for subsequent requests.
  const updatedTestID = resArticleUpdate.article.slug;

  const resArticles = await api
    .path("/articles")
    .params({ limit: 10, offset: 0 })
    .getRequest(200);
  await expect(resArticles).shouldMatchSchema("articles", "GET_articles", true);

  const resArticleDelete = await api
    .path(`/articles/${updatedTestID}`)
    .deleteRequest(204);
});
