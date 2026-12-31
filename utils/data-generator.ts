import { fakerEN } from "@faker-js/faker";
import articlePayload from "../request-objects/POST-article.json";

export function getNewRandomArticle() {
  const articleRequest = structuredClone(articlePayload);
  articleRequest.article.title = fakerEN.lorem.sentence(5);
  articleRequest.article.description = fakerEN.lorem.sentence(5);
  articleRequest.article.body = fakerEN.lorem.paragraph(2);
  return articleRequest;
}

export type ArticleData = {
  title: string;
  description: string;
  body: string;
};

/**
 * Builds an article request payload from a fixed data-driven test case
 * (see test-data/articles.data.json) instead of random faker data.
 */
export function getArticleFromData(data: ArticleData) {
  const articleRequest = structuredClone(articlePayload);
  articleRequest.article.title = data.title;
  articleRequest.article.description = data.description;
  articleRequest.article.body = data.body;
  return articleRequest;
}
