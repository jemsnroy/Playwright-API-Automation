import { test } from "../../utils/fixtures";
import { expect } from "../../utils/custom-expect";

test.describe("Tags API", () => {
  test("GET /tags returns the expected tag list", { tag: "@smoke" }, async ({ tagsApi }) => {
    const res = await tagsApi.getTags();
    await expect(res).shouldMatchSchema("tags", "GET_Tags");
    expect(res.tags[0]).shouldBe("Test");
  });
});
