import { APIRequestContext, expect } from "@playwright/test";

export class RequestHandler {
  private _baseURL: string = "";
  private _defaultURL: string = "";
  private _path: string = "";
  private _parameters: object = {};
  private _headers: Record<string, string> = {};
  private _payload: object = {};
  private _request: APIRequestContext;

  constructor(request: APIRequestContext, defaultURL: string) {
    this._request = request;
    this._defaultURL = defaultURL;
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

  getURL() {
    const url = new URL(`${this._baseURL || this._defaultURL}${this._path}`);

    for (const [key, value] of Object.entries(this._parameters)) {
      url.searchParams.append(key, value);
    }
    console.log("REQUEST URL:",url.toString())
    return url.toString();
  }

  async getRequest(statusCode: number) {
    const res = await this._request.get(this.getURL(), {
      headers: this._headers,
    });
    expect(res.status()).toBe(statusCode);
    return res.json();
  }

  async postRequest(statusCode: number) {
    const res = await this._request.post(this.getURL(), {
      data: this._payload,
      headers: this._headers,
    });
    expect(res.status()).toBe(statusCode);
    return res.json();
  }

  async deleteRequest(statusCode: number) {
    const res = await this._request.delete(this.getURL(), {
      headers: this._headers
    });
    expect(res.status()).toBe(statusCode);
  }

  async putRequest(statusCode: number) {
    const res = await this._request.put(this.getURL(), {
      data: this._payload,
      headers: this._headers,
    });
    expect(res.status()).toBe(statusCode);
    return res.json();
  }
}
