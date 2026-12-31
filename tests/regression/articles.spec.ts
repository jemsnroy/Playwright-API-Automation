import { test } from "../../utils/fixtures";
import { expect } from "../../utils/custom-expect";
import { getArticleFromData, getNewRandomArticle } from "../../utils/data-generator";
import articlesData from "../../test-data/articles.data.json";

test.describe("Articles API - full lifecycle", () => {
  for (const data of articlesData.validArticles) {
    test(
      `CREATE, UPDATE and DELETE article: "${data.title}"`,
      { tag: "@regression" },
      async ({ articlesApi }) => {
        const articleRequest = getArticleFromData(data);

        const created = await articlesApi.createArticle(articleRequest);
        await expect(created).shouldMatchSchema("articles", "POST_articles");
        expect(created.article.title).shouldBe(data.title);

        const updatedPayload = getNewRandomArticle();
        const updated = await articlesApi.updateArticle(created.article.slug, updatedPayload);
        await expect(updated).shouldMatchSchema("articles", "PUT_articles");

        const listed = await articlesApi.getArticles({ limit: 10, offset: 0 });
        await expect(listed).shouldMatchSchema("articles", "GET_articles");

        await articlesApi.deleteArticle(updated.article.slug);
      },
    );
  }
});
