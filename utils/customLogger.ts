export class CustomLogger {
  private _recentLogs: any[] = [];

  requestLogger(
    requestType: string,
    requestURL: string,
    requestHeaders: Record<string, string>,
    requestPayload?: any,
  ) {
    const logEntry = {
      requestType,
      requestURL,
      requestHeaders,
      requestPayload,
    };
    this._recentLogs.push({ type: "Request Details", data: logEntry });
  }
  responseLogger(statusCode: number, responseBody?: any) {
    const logEntry = {
      statusCode,
      responseBody,
    };
    this._recentLogs.push({ type: "Response Details", data: logEntry });
  }

  getRecentLogs() {
    const logs = this._recentLogs
      .map((log) => {
        return `===${log.type}===\n${JSON.stringify(log.data, null, 4)}`;
      })
      .join("\n\n");
    return logs;
  }
}
