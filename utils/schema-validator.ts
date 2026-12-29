import fs from "fs/promises";
import path from "path";
import Ajv from "ajv";
import { createSchema } from "genson-js";

const PATH_SCHEMA_BASE = "./response-schemas";

const ajv = new Ajv({ allErrors: true });
export async function validateSchemas(
  responseBody: object,
  dirName: string,
  fileName: string,
  createSchemaFlag: boolean = false,
) {
  const schemaPath = path.join(
    PATH_SCHEMA_BASE,
    dirName,
    `${fileName}-Schemas.json`,
  );

  if (createSchemaFlag) {
    try {
      const generatedSchema = createSchema(responseBody);
      await fs.mkdir(path.dirname(schemaPath), { recursive: true });
      await fs.writeFile(schemaPath, JSON.stringify(generatedSchema, null, 4));
    } catch (error: any) {
      throw new Error(`Failed to create schema file: ${error.message}`);
    }
  }

  const userSchema: any = await loadSchema(schemaPath);

  const ajv = new Ajv({ allErrors: true });
  const validate = ajv.compile(userSchema);
  const valid = validate(responseBody);

  if (!valid) {
    throw new Error(
      `Schema validation failed :: ${fileName}-Schemas.json:\n\n` +
        `${JSON.stringify(validate.errors, null, 4)}\n\n` +
        `Actual response body:\n${JSON.stringify(responseBody, null, 4)}`,
    );
  }
}

async function loadSchema(schemaPath: string) {
  try {
    const schemaContent = await fs.readFile(schemaPath, "utf-8");
    return JSON.parse(schemaContent);
  } catch (error: any) {
    throw new Error(`FAILED TO LOAD AND READ SCHEMA ${error.message}`);
  }
}
