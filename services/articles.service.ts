import { RequestHandler } from "../utils/requestHandler";

export type ArticleListParams = {
  limit?: number;
  offset?: number;
  tag?: string;
};

/**
 * Service object encapsulating all `/articles` endpoint interactions.
 * Keeps endpoint paths and request shaping out of test files.
 */
export class ArticlesService {
  constructor(private readonly api: RequestHandler) {}

  async getArticles(
    params: ArticleListParams = { limit: 10, offset: 0 },
    statusCode: number = 200,
  ) {
    return this.api.path("/articles").params(params).getRequest(statusCode);
  }

  async createArticle(payload: object, statusCode: number = 201) {
    return this.api.path("/articles").body(payload).postRequest(statusCode);
  }

  async updateArticle(slug: string, payload: object, statusCode: number = 200) {
    return this.api.path(`/articles/${slug}`).body(payload).putRequest(statusCode);
  }

  async deleteArticle(slug: string, statusCode: number = 204) {
    return this.api.path(`/articles/${slug}`).deleteRequest(statusCode);
  }
}
