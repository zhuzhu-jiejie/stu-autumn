import { describe, expect, test } from "vitest";
import {
  DEMO_OTP_CODE,
  buildPasswordSetupHash,
  hashPassword,
  normalizeLoginIdentifier,
  validateOtpLoginInput,
  validatePasswordSetupInput,
  validateProfileInput,
  validateRegistrationInput,
  verifyPassword
} from "../src/lib/auth";

describe("registration auth helpers", () => {
  test("normalizes email and phone login identifiers", () => {
    expect(normalizeLoginIdentifier(" Student@Example.COM ")).toEqual({
      kind: "email",
      value: "student@example.com"
    });
    expect(normalizeLoginIdentifier(" 138 0013 8000 ")).toEqual({
      kind: "phone",
      value: "13800138000"
    });
    expect(normalizeLoginIdentifier("bad-account")).toBeNull();
  });

  test("accepts one-time-code login input for either returning or first-time users", () => {
    const result = validateOtpLoginInput({
      identifier: "new-student@example.com",
      code: DEMO_OTP_CODE
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.identifier).toEqual({
        kind: "email",
        value: "new-student@example.com"
      });
    }
  });

  test("rejects invalid one-time-code login input", () => {
    const result = validateOtpLoginInput({
      identifier: "not-an-account",
      code: "000000"
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContain("请输入有效的邮箱或手机号");
      expect(result.errors).toContain("验证码不正确");
    }
  });

  test("creates a password setup hash for first-time code login users", async () => {
    const hash = await buildPasswordSetupHash("new-student@example.com");

    expect(hash).toMatch(/^scrypt:/);
    await expect(verifyPassword("new-student@example.com", hash)).resolves.toBe(false);
  });

  test("allows optional password setup during onboarding", () => {
    expect(validatePasswordSetupInput({ password: "", confirmPassword: "" })).toEqual({
      ok: true,
      data: null
    });

    expect(validatePasswordSetupInput({ password: "Passw0rd!", confirmPassword: "Passw0rd!" })).toEqual({
      ok: true,
      data: "Passw0rd!"
    });
  });

  test("rejects weak or mismatched password setup", () => {
    const result = validatePasswordSetupInput({
      password: "123",
      confirmPassword: "456"
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContain("密码至少 8 位，并包含字母和数字");
      expect(result.errors).toContain("两次输入的密码不一致");
    }
  });

  test("normalizes minimal registration input", () => {
    const result = validateRegistrationInput({
      email: "  Student@Example.COM ",
      password: "Passw0rd!",
      confirmPassword: "Passw0rd!",
      nickname: "  秋招同学 "
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.email).toBe("student@example.com");
      expect(result.data.nickname).toBe("秋招同学");
      expect(result.data.password).toBe("Passw0rd!");
    }
  });

  test("minimal registration does not require profile fields", () => {
    const result = validateRegistrationInput({
      email: "student@example.com",
      password: "Passw0rd!",
      confirmPassword: "Passw0rd!",
      nickname: "秋招同学"
    });

    expect(result.ok).toBe(true);
  });

  test("rejects weak or mismatched registration input", () => {
    const result = validateRegistrationInput({
      email: "bad-email",
      password: "123",
      confirmPassword: "456",
      nickname: ""
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContain("请输入有效邮箱");
      expect(result.errors).toContain("密码至少 8 位，并包含字母和数字");
      expect(result.errors).toContain("两次输入的密码不一致");
      expect(result.errors).toContain("昵称不能为空");
    }
  });

  test("normalizes profile onboarding input", () => {
    const result = validateProfileInput({
      school: " 示例大学 ",
      degree: "本科",
      grade: "大三",
      major: " 软件工程 ",
      graduationYear: "2027",
      targetIndustries: "互联网/软件, 金融/银行/证券",
      targetCities: "上海, 深圳",
      skills: "Java, React, 数据库",
      identityType: "JUNIOR_PROFESSIONAL",
      workYears: "2",
      targetRecruitmentTypes: ["SOCIAL", "REFERRAL"],
      expectedSalaryRange: "20k-30k",
      preferredWorkModes: ["FULL_TIME", "HYBRID"],
      availableStartDate: "2026-07-01"
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.school).toBe("示例大学");
      expect(result.data.major).toBe("软件工程");
      expect(result.data.graduationYear).toBe(2027);
      expect(result.data.targetIndustries).toEqual(["互联网/软件", "金融/银行/证券"]);
      expect(result.data.skills).toEqual(["Java", "React", "数据库"]);
      expect(result.data.identityType).toBe("JUNIOR_PROFESSIONAL");
      expect(result.data.workYears).toBe(2);
      expect(result.data.targetRecruitmentTypes).toEqual(["SOCIAL", "REFERRAL"]);
      expect(result.data.expectedSalaryRange).toBe("20k-30k");
      expect(result.data.preferredWorkModes).toEqual(["FULL_TIME", "HYBRID"]);
      expect(result.data.availableStartDate).toEqual(new Date("2026-07-01T00:00:00.000Z"));
    }
  });

  test("rejects invalid profile onboarding input", () => {
    const result = validateProfileInput({
      school: "",
      degree: "",
      grade: "",
      major: "",
      graduationYear: "not-a-year",
      identityType: "JUNIOR_PROFESSIONAL",
      workYears: "5",
      targetRecruitmentTypes: ["NOT_A_TYPE"],
      preferredWorkModes: ["FULL_TIME", "BAD_MODE"],
      availableStartDate: "not-a-date"
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContain("学校不能为空");
      expect(result.errors).toContain("学历不能为空");
      expect(result.errors).toContain("年级不能为空");
      expect(result.errors).toContain("专业不能为空");
      expect(result.errors).toContain("毕业年份不合法");
      expect(result.errors).toContain("0-3 年职场新人工作年限需在 0 到 3 年之间");
      expect(result.errors).toContain("目标招聘类型不合法");
      expect(result.errors).toContain("偏好工作方式不合法");
      expect(result.errors).toContain("可到岗日期不合法");
    }
  });

  test("hashes passwords with a salt and verifies them", async () => {
    const hash = await hashPassword("Passw0rd!");

    expect(hash).toMatch(/^scrypt:/);
    expect(hash).not.toContain("Passw0rd!");
    await expect(verifyPassword("Passw0rd!", hash)).resolves.toBe(true);
    await expect(verifyPassword("WrongPass0rd!", hash)).resolves.toBe(false);
  });
});
