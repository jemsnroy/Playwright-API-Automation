import { test, expect } from "@playwright/test";

test("POST request for login", async ({ request }) => {
  const responseLogin = await request.post(
    "https://conduit-api.bondaracademy.com/api/users/login",
    {
      data: {
        user: {
          email: "morehuman123@gmail.com",
          password: "morehuman@123",
        },
      },
    },
  );

  expect(responseLogin.status()).toBe(200);

  const responseJSONLogin = await responseLogin.json();
  console.log("Response body:", responseJSONLogin);

  const tokenAPI = responseJSONLogin.user.token;
  console.log("API token:", tokenAPI);

  //Let's add a new article:

  const tokenAuth = "Token " + tokenAPI;
  console.log("tokenAuth:", tokenAuth);

  const responseArticleNew = await request.post(
    "https://conduit-api.bondaracademy.com/api/articles/",
    {
      data: {
        article: {
          title: "test02",
          description: "playing with API request",
          body: "test02",
          tagList: [],
        },
      },
      headers: {
        Authorization: tokenAuth,
      },
    },
  );

  const responseJSONArticleNew = await responseArticleNew.json();

  console.log("Status code:", responseArticleNew.status());
  expect(responseArticleNew).toBeOK();

  console.log("Response body:", responseJSONArticleNew);
  console.log("Article title:", responseJSONArticleNew.article.title);
  expect(responseJSONArticleNew.article.title).toEqual("test02");

  // Let's check this new article is added to the all articles call or not:

  const responseArticle = await request.get(
    "https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0",
    {
      headers: {
        Authorization: tokenAuth,
      },
    },
  );

  console.log("Status code:", responseArticle.status());

  const responseJSONArticle = await responseArticle.json();
  console.log("Response body:", responseJSONArticle);

  expect(responseJSONArticle.articles[0].title).toEqual("test02");

  const idArtical = responseJSONArticle.articles[0].slug;
  console.log("Article Id:", idArtical);

  // Let's update the content of newly updated article:
  const responseArticleUpdate = await request.put(
    `https://conduit-api.bondaracademy.com/api/articles/${idArtical}`,
    {
      data: {
        article: {
          title: "test02",
          description: "playing with API request",
          body: "It's all about API testing",
          tagList: [],
          slug: idArtical,
        },
      },
      headers: {
        Authorization: tokenAuth,
      },
    },
  );
  console.log("Status", responseArticleUpdate.status());
  console.log("Response body:", await responseArticleUpdate.json());

  // Let's delete newly added article:

  const responseArticleDelete = await request.delete(
    `https://conduit-api.bondaracademy.com/api/articles/${idArtical}`,
    {
      headers: {
        Authorization: tokenAuth,
      },
    },
  );

  console.log("Status code:", responseArticleDelete.status());
});
