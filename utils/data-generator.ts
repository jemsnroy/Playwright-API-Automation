import { fakerEN } from "@faker-js/faker";
import articlePayload from "../request-objects/POST-article.json";

export function getNewRandomArticle() {
  const articleRequest = structuredClone(articlePayload);
  articleRequest.article.title = fakerEN.lorem.sentence(5);
  articleRequest.article.description = fakerEN.lorem.sentence(5);
  articleRequest.article.body = fakerEN.lorem.paragraph(2);
  return articleRequest;
}
