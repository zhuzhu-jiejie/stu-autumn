import { describe, expect, test } from "vitest";
import {
  hashPassword,
  validateProfileInput,
  validateRegistrationInput,
  verifyPassword
} from "../src/lib/auth";

describe("registration auth helpers", () => {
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
      targetIndustries: "互联网 / 软件, 金融 / 银行 / 证券",
      targetCities: "上海, 深圳",
      skills: "Java, React, 数据库"
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.school).toBe("示例大学");
      expect(result.data.major).toBe("软件工程");
      expect(result.data.graduationYear).toBe(2027);
      expect(result.data.targetIndustries).toEqual(["互联网 / 软件", "金融 / 银行 / 证券"]);
      expect(result.data.skills).toEqual(["Java", "React", "数据库"]);
    }
  });

  test("rejects invalid profile onboarding input", () => {
    const result = validateProfileInput({
      school: "",
      degree: "",
      grade: "",
      major: "",
      graduationYear: "not-a-year"
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContain("学校不能为空");
      expect(result.errors).toContain("学历不能为空");
      expect(result.errors).toContain("年级不能为空");
      expect(result.errors).toContain("专业不能为空");
      expect(result.errors).toContain("毕业年份不合法");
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
