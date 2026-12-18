import { expect, test } from "./fixtures";

/*
 * The passport ("📒 Progress", the side rail's "My progress" on a desktop) in the demo, when the
 * browser's IndexedDB never answers its open() (WebKit's hanging open, a stuck profile). The
 * demo keeps practice in IndexedDB; before the open had a time limit, the passport sat on
 * "Opening the notebook…" forever. Now it falls back to memory and shows the labelled sample.
 */
test("the passport opens even when IndexedDB never answers", async ({ page }) => {
  await page.addInitScript(() => {
    // a request whose events never fire
    IDBFactory.prototype.open = function () {
      return {} as IDBOpenDBRequest;
    };
  });
  await page.goto("./");
  await page.getByRole("button", { name: /^(My progress \(concept passport\)|📒 Progress)$/ }).locator("visible=true").first().click();
  const dialog = page.getByRole("dialog", { name: /Concept passport/i });
  // the store gives up on IndexedDB after 2.5 s
  await expect(dialog).toContainText("Sample notebook", { timeout: 6_000 });
  await expect(dialog).toContainText("Passport pages");
  await expect(dialog).not.toContainText("Opening the notebook");
});
