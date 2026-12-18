import { describe, expect, it } from "vitest";

import { nextTrail } from "./visited-trail";

const page = (name: string) => ({ href: `/${name}`, title: name });

describe("nextTrail", () => {
  it("appends new pages in order", () => {
    expect(nextTrail([page("a")], page("b")).map((step) => step.href)).toEqual(["/a", "/b"]);
  });

  it("cuts the trail back when a page is revisited", () => {
    expect(nextTrail([page("a"), page("b"), page("c")], page("b")).map((step) => step.href)).toEqual(["/a", "/b"]);
  });

  it("keeps only the latest five steps", () => {
    const steps = ["a", "b", "c", "d", "e"].map(page);
    expect(nextTrail(steps, page("f")).map((step) => step.href)).toEqual(["/b", "/c", "/d", "/e", "/f"]);
  });
});
