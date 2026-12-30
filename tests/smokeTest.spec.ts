import { test } from "../utils/fixtures";
import { expect } from "../utils/custom-expect";
import { config } from "../test.config";
import { generateToken } from "../helpers/authToken.helper";
import { validateSchemas } from "../utils/schema-validator";
import { fakerEN } from '@faker-js/faker';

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
  await expect(res).shouldMatchSchema("tags", "GET_Tags",true);
  expect(res.tags[0]).shouldBe("Test");
});

test("GET reqeust for articles", async ({ api }) => {
  const res = await api
    .path("/articles")
    .params({ limit: 10, offset: 0 })
    .getRequest(200);

  // console.log("Response Body:", res);

  const res2 = await api
    // .url("https://conduit-api.bondaracademy.com/api")  // It will pick default URL because we didn't provide it explicitly.
    .path("/tags")
    .getRequest(200);

  expect(res2.tags[0]).shouldBe("Test");
});

test("CREATE and DELETE article", async ({ api }) => {
  /**
   *  CREATE AN ARTICLE:
   */

  const title:string = fakerEN.lorem.sentence(5);
  const res = await api
    .path("/articles")
    .body({
      article: {
        title: title,
        description: "playing with API request",
        body: title,
        tagList: [],
      },
    })
    .postRequest(201);
  const testID = res.article.slug;

  // Let's update the content of newly updated article:
  const resArticleUpdate = await api
    .path(`/articles/${testID}`)
    .body({
      article: {
        title: "test01",
        description: "playing with API request",
        body: "It's all about API testing",
        tagList: [],
        slug: testID,
      },
    })
    .putRequest(200);

  // Updating the title changes the slug, so use the updated slug for subsequent requests.
  const updatedTestID = resArticleUpdate.article.slug;

  const resArticles = await api
    .path("/articles")
    .params({ limit: 10, offset: 0 })
    .getRequest(200);

  const resArticleDelete = await api
    .path(`/articles/${updatedTestID}`)
    .deleteRequest(204);
});
