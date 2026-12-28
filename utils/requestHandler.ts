import { APIRequestContext, expect, test } from "@playwright/test";
import { CustomLogger } from "./customLogger";

export class RequestHandler {
  private _baseURL: string | undefined = "";
  private _defaultURL: string = "";
  private _path: string | undefined = "";
  private _parameters: object = {};
  private _headers: Record<string, string> = {};
  private _payload: object = {};
  private _request: APIRequestContext;
  private _logger: CustomLogger;
  private _defaultAuthToken: string;
  private _clearAuthFlag: boolean = false;

  constructor(
    request: APIRequestContext,
    defaultURL: string,
    logger: CustomLogger,
    authToken: string = "",
  ) {
    this._request = request;
    this._defaultURL = defaultURL;
    this._logger = logger;
    this._defaultAuthToken = authToken;
  }

  url(url: string) {
    this._baseURL = url;
    return this;
  }

  path(path: string) {
    this._path = path;
    return this;
  }

  params(parameters: object) {
    this._parameters = parameters;
    return this;
  }

  headers(headers: Record<string, string>) {
    this._headers = headers;
    return this;
  }

  body(payload: object) {
    this._payload = payload;
    return this;
  }

  clearAuth() {
    this._clearAuthFlag = true;
    return this;
  }

  async getRequest(statusCode: number) {
    let res: any;
    await test.step(`GET : ${this.getURL()}`, async ({}) => {
      this._logger.requestLogger("GET", this.getURL(), this.getHeaders());
      res = await this._request.get(this.getURL(), {
        headers: this.getHeaders(),
      });
      this.cleanupFields();
      const actStatusCode: number = res.status();
      this._logger.responseLogger(actStatusCode, await res.json());
      this.statusCodeValidator(
        "GET",
        statusCode,
        actStatusCode,
        this.getRequest,
      );
    });
    return await res.json();
  }

  async postRequest(statusCode: number) {
    this._logger.requestLogger(
      "POST",
      this.getURL(),
      this.getHeaders(),
      this._payload,
    );
    const res = await this._request.post(this.getURL(), {
      data: this._payload,
      headers: this.getHeaders(),
    });

    this.cleanupFields();
    const actStatusCode: number = res.status();
    this._logger.responseLogger(actStatusCode, await res.json());
    this.statusCodeValidator(
      "POST",
      statusCode,
      actStatusCode,
      this.postRequest,
    );
    return await res.json();
  }

  async deleteRequest(statusCode: number) {
    this._logger.requestLogger("DELETE", this.getURL(), this.getHeaders());
    const res = await this._request.delete(this.getURL(), {
      headers: this.getHeaders(),
    });
    this.cleanupFields();
    const actStatusCode: number = res.status();
    this._logger.responseLogger(actStatusCode);
    this.statusCodeValidator(
      "DELETE",
      statusCode,
      actStatusCode,
      this.deleteRequest,
    );
  }

  async putRequest(statusCode: number) {
    this._logger.requestLogger(
      "PUT",
      this.getURL(),
      this.getHeaders(),
      this._payload,
    );
    const res = await this._request.put(this.getURL(), {
      data: this._payload,
      headers: this.getHeaders(),
    });
    this.cleanupFields();
    const actStatusCode: number = res.status();
    this._logger.responseLogger(actStatusCode, await res.json());
    this.statusCodeValidator("PUT", statusCode, actStatusCode, this.putRequest);
    return await res.json();
  }

  private getURL() {
    const url = new URL(`${this._baseURL || this._defaultURL}${this._path}`);

    for (const [key, value] of Object.entries(this._parameters)) {
      url.searchParams.append(key, value);
    }
    return url.toString();
  }

  private statusCodeValidator(
    requestType: string,
    expectedStatusCode: number,
    actualStatusCode: number,
    caller: Function,
  ) {
    const logs = this._logger.getRecentLogs();
    if (actualStatusCode !== expectedStatusCode) {
      const error = new Error(
        `API Assertion Failed: ${requestType} ${this.getURL()}\nExpected status: ${expectedStatusCode}\nActual status: ${actualStatusCode}\n\n${logs}`,
      );
      Error.captureStackTrace(error, caller);
      throw error;
    } else {
      console.log(logs);
    }
  }

  private getHeaders() {
    if (!this._clearAuthFlag) {
      this._headers["Authorization"] =
        this._headers["Authorization"] || this._defaultAuthToken;
    }
    return this._headers;
  }

  private cleanupFields() {
    (((this._baseURL = undefined),
    (this._headers = {}),
    (this._parameters = {}),
    (this._path = undefined),
    (this._parameters = {}),
    (this._payload = {})),
      (this._clearAuthFlag = false));
  }
}
