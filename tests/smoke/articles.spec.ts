import { test } from "../../utils/fixtures";
import { expect } from "../../utils/custom-expect";

test.describe("Articles API", () => {
  test(
    "GET /articles returns a paginated article list",
    { tag: "@smoke" },
    async ({ articlesApi }) => {
      const res = await articlesApi.getArticles({ limit: 10, offset: 0 });
      await expect(res).shouldMatchSchema("articles", "GET_articles");
    },
  );
});
