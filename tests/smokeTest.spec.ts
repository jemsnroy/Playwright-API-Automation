import { test } from "../utils/fixtures";

let authToken: string;

test.beforeAll("Authentication token", async ({ api }) => {
  const res = await api
    .path("/users/login")
    .headers({ "Content-Type": "application/json" })
    .body({
      user: {
        email: "morehuman123@gmail.com",
        password: "morehuman@123",
      },
    })
    .postRequest(200);

  console.log("Response Body:", res);
  authToken = "Token " + res.user.token;
});

test("GET request for tags", async ({ api }) => {
  const res = await api
    // .url("https://conduit-api.bondaracademy.com/api")  // It will pick default URL because we didn't provide it explicitly.
    .path("/tags")
    .getRequest(200);
  console.log("Response Body:", res);
});

test("GET reqeust for articles", async ({ api }) => {
  const res = await api
    .url("https://conduit-api.bondaracademy.com/api")
    .path("/articles")
    .params({ limit: 10, offset: 0 })
    .getRequest(200);

  console.log("Response Body:", res);
});

test("CREATE and DELETE article", async ({ api }) => {
  /**
   *  CREATE AN ARTICLE:
   */
  const res = await api
    .path("/articles")
    .headers({
      "Content-Type": "application/json",
      Authorization: authToken,
    })
    .body({
      article: {
        title: "test03",
        description: "playing with API request",
        body: "test03",
        tagList: [],
      },
    })
    .postRequest(201);
  const testID = res.article.slug;

  // Let's update the content of newly updated article:
  const resArticleUpdate = await api
    .path(`/articles/${testID}`)
    .headers({ Authorization: authToken })
    .body({
        article: {
          title: "test01",
          description: "playing with API request",
          body: "It's all about API testing",
          tagList: [],
          slug: testID,
        }
    }).putRequest(200);

  // Updating the title changes the slug, so use the updated slug for subsequent requests.
  const updatedTestID = resArticleUpdate.article.slug;

  const resArticles = await api
    .path("/articles")
    .params({ limit: 10, offset: 0 })
    .headers({ Authorization: authToken })
    .getRequest(200);

  const resArticleDelete = await api
    .path(`/articles/${updatedTestID}`)
    .headers({ Authorization: authToken })
    .deleteRequest(204);
});
