import { expect as baseExpect } from "@playwright/test";
import { CustomLogger } from "./customLogger";
import { validateSchemas } from "./schema-validator";

let customeLogger: CustomLogger;

export const setCustomLogger = (logger: CustomLogger) => {
  customeLogger = logger;
};

declare global {
  namespace PlaywrightTest {
    interface Matchers<R, T = unknown> {
      shouldEqual(expected: T): R;
      shouldBe(expected: T): R;
      shouldMatchSchema(dirname: string, fileName: string, createSchemaFlag?: boolean): Promise<R>;
    }
  }
}

export const expect = baseExpect.extend({
  async shouldMatchSchema(
    recieved: any,
    dirname: string,
    fileName: string,
    createSchemaFlag: boolean = false,
  ) {
    let pass: boolean;
    let logs: string = "";
    let message: string = "";
    try {
      await validateSchemas(recieved, dirname, fileName, createSchemaFlag);
      pass = true;
    } catch (e: any) {
      pass = false;
      logs = customeLogger?.getRecentLogs() ?? "";
      message = `${e.message}\n\n` + `Recent API Activity: \n\n${logs}`;
    }

    return {
      message: () => message,
      pass,
    };
  },

  shouldEqual(recieved: any, expected: any) {
    let pass: boolean;
    let logs: string = "";
    try {
      baseExpect(recieved).toEqual(expected);
      pass = true;
    } catch (e: any) {
      pass = false;
    }
    logs = customeLogger?.getRecentLogs() ?? "";

    const hint = this.isNot ? "not" : "";
    const message =
      this.utils.matcherHint("shouldEqual", undefined, undefined, {
        isNot: this.isNot,
      }) +
      "\n\n" +
      `Expected: ${hint} ${this.utils.printExpected(expected)}\n` +
      `Received: ${this.utils.printReceived(recieved)}\n` +
      `Recent API Activity: \n\n${logs}`;

    return {
      message: () => message,
      pass,
    };
  },

  shouldBe(recieved: any, expected: any) {
    let pass: boolean;
    let logs: string = "";
    try {
      baseExpect(recieved).toEqual(expected);
      pass = true;
    } catch (e: any) {
      pass = false;
    }
    logs = customeLogger?.getRecentLogs() ?? "";

    const hint = this.isNot ? "not" : "";
    const message =
      this.utils.matcherHint("shouldBe", undefined, undefined, {
        isNot: this.isNot,
      }) +
      "\n\n" +
      `Expected: ${hint} ${this.utils.printExpected(expected)}\n` +
      `Received: ${this.utils.printReceived(recieved)}\n` +
      `Recent API Activity: \n\n${logs}`;

    return {
      message: () => message,
      pass,
    };
  },
});
