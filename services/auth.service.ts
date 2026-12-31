import { RequestHandler } from "../utils/requestHandler";

/**
 * Service object encapsulating all `/users` authentication endpoint interactions.
 */
export class AuthService {
  constructor(private readonly api: RequestHandler) {}

  async login(email: string, password: string, statusCode: number = 200) {
    return this.api
      .path("/users/login")
      .clearAuth()
      .headers({ "Content-Type": "application/json" })
      .body({ user: { email, password } })
      .postRequest(statusCode);
  }
}
