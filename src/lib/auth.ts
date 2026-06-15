import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { normalizeText } from "./security";

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;

export type RegistrationInput = {
  email: unknown;
  password: unknown;
  confirmPassword: unknown;
  nickname: unknown;
  school: unknown;
  degree: unknown;
  grade: unknown;
  major: unknown;
  graduationYear: unknown;
  targetIndustries?: unknown;
  targetCities?: unknown;
  skills?: unknown;
};

export type ValidRegistrationData = {
  email: string;
  password: string;
  nickname: string;
  school: string;
  degree: string;
  grade: string;
  major: string;
  graduationYear: number;
  targetIndustries: string[];
  targetCities: string[];
  skills: string[];
};

export type RegistrationValidationResult =
  | { ok: true; data: ValidRegistrationData }
  | { ok: false; errors: string[] };

export function validateRegistrationInput(input: RegistrationInput): RegistrationValidationResult {
  const email = normalizeText(input.email).toLowerCase();
  const password = typeof input.password === "string" ? input.password : "";
  const confirmPassword = typeof input.confirmPassword === "string" ? input.confirmPassword : "";
  const graduationYear = Number(normalizeText(input.graduationYear));
  const data = {
    email,
    password,
    nickname: normalizeText(input.nickname),
    school: normalizeText(input.school),
    degree: normalizeText(input.degree),
    grade: normalizeText(input.grade),
    major: normalizeText(input.major),
    graduationYear,
    targetIndustries: splitTags(input.targetIndustries),
    targetCities: splitTags(input.targetCities),
    skills: splitTags(input.skills)
  };

  const errors: string[] = [];

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("请输入有效邮箱");
  }

  if (!isStrongEnoughPassword(password)) {
    errors.push("密码至少 8 位，并包含字母和数字");
  }

  if (password !== confirmPassword) {
    errors.push("两次输入的密码不一致");
  }

  for (const [key, label] of [
    ["nickname", "昵称"],
    ["school", "学校"],
    ["degree", "学历"],
    ["grade", "年级"],
    ["major", "专业"]
  ] as const) {
    if (!data[key]) {
      errors.push(`${label}不能为空`);
    }
  }

  if (!Number.isInteger(graduationYear) || graduationYear < 2020 || graduationYear > 2100) {
    errors.push("毕业年份不合法");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, data };
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
  return `scrypt:${salt}:${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [algorithm, salt, hash] = storedHash.split(":");

  if (algorithm !== "scrypt" || !salt || !hash) {
    return false;
  }

  const expected = Buffer.from(hash, "hex");
  const actual = (await scryptAsync(password, salt, expected.length)) as Buffer;

  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function isStrongEnoughPassword(password: string) {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

function splitTags(value: unknown) {
  return normalizeText(value)
    .split(/[,，]/)
    .map((item) => normalizeText(item))
    .filter(Boolean)
    .slice(0, 20);
}
