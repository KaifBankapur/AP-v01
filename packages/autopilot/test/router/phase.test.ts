import { describe, expect, test } from "bun:test"
import { RouterPhase } from "@/router/phase"

describe("RouterPhase.detectPhase", () => {
  test("classifies explicit planning intent as a planner phase", () => {
    expect(RouterPhase.detectPhase("Plan the migration approach")).toBe("planner")
    expect(RouterPhase.detectPhase("Design the architecture for the new module")).toBe("planner")
    expect(RouterPhase.detectPhase("Write an implementation plan for auth")).toBe("planner")
    expect(RouterPhase.detectPhase("Break down the work into steps")).toBe("planner")
    expect(RouterPhase.detectPhase("What is the high-level strategy?")).toBe("planner")
  })

  test("classifies implementation, fixes, and questions as a coder phase", () => {
    expect(RouterPhase.detectPhase("Implement the plan")).toBe("coder")
    expect(RouterPhase.detectPhase("Fix the failing test in main.ts")).toBe("coder")
    expect(RouterPhase.detectPhase("Add error handling to the client")).toBe("coder")
    expect(RouterPhase.detectPhase("Why does this throw?")).toBe("coder")
    expect(RouterPhase.detectPhase("Hello")).toBe("coder")
  })
})
