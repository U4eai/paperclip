import { describe, expect, it } from "vitest";

import {
  assertClaudeManagedQualification,
  CLAUDE_MANAGED_QUALIFIED_ADVISOR_MODELS,
} from "./provider-profile-qualification.js";

const base = {
  probedAt: "2026-12-01T00:00:00.000Z",
  betaVersion: "managed-agents-2026-04-01",
  environmentPolicy: "limited_no_hosts_no_packages",
};

describe("assertClaudeManagedQualification", () => {
  it("keeps accepting the original no-multi-agent attestation", () => {
    expect(
      assertClaudeManagedQualification(
        { ...base, agentCapabilities: "no_tools_no_mcp_no_skills_no_multiagent" },
        { required: true },
      ),
    ).toBe(true);
  });

  it.each(CLAUDE_MANAGED_QUALIFIED_ADVISOR_MODELS)(
    "accepts an advisor-only attestation pinned to %s",
    (advisorModel) => {
      expect(
        assertClaudeManagedQualification(
          {
            ...base,
            agentCapabilities: "no_tools_no_mcp_no_skills_advisor_only",
            advisorModel,
          },
          { required: true },
        ),
      ).toBe(true);
    },
  );

  it.each([
    [
      "advisor capability without a pinned model",
      { agentCapabilities: "no_tools_no_mcp_no_skills_advisor_only" },
      "exact qualification attestation fields",
    ],
    [
      "an advisor model Anthropic does not pair with the executor",
      {
        agentCapabilities: "no_tools_no_mcp_no_skills_advisor_only",
        advisorModel: "claude-haiku-4-5-20251001",
      },
      "does not match the qualified profile",
    ],
    [
      "an advisor model on the no-multi-agent attestation",
      {
        agentCapabilities: "no_tools_no_mcp_no_skills_no_multiagent",
        advisorModel: "claude-opus-5-5",
      },
      "exact qualification attestation fields",
    ],
    [
      "an unknown capability",
      { agentCapabilities: "no_tools_no_mcp_no_skills_coordinator", advisorModel: "claude-opus-5-5" },
      "exact qualification attestation fields",
    ],
  ])("rejects %s", (_label, fields, message) => {
    expect(() =>
      assertClaudeManagedQualification({ ...base, ...fields }, { required: true }),
    ).toThrow(message);
  });
});
