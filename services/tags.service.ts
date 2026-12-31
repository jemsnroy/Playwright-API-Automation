import { RequestHandler } from "../utils/requestHandler";

/**
 * Service object encapsulating all `/tags` endpoint interactions.
 * Keeps endpoint paths and request shaping out of test files.
 */
export class TagsService {
  constructor(private readonly api: RequestHandler) {}

  async getTags(statusCode: number = 200) {
    return this.api.path("/tags").getRequest(statusCode);
  }
}
