import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { normalizeText } from "./security";

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;

export const DEMO_OTP_CODE = "246810";

export type LoginIdentifier =
  | { kind: "email"; value: string }
  | { kind: "phone"; value: string };

export type OtpLoginInput = {
  identifier: unknown;
  code: unknown;
};

export type ValidOtpLoginData = {
  identifier: LoginIdentifier;
};

export type PasswordSetupInput = {
  password: unknown;
  confirmPassword: unknown;
};

export type RegistrationInput = {
  email: unknown;
  password: unknown;
  confirmPassword: unknown;
  nickname: unknown;
};

export type ValidRegistrationData = {
  email: string;
  password: string;
  nickname: string;
};

export type ProfileInput = {
  school: unknown;
  degree: unknown;
  grade: unknown;
  major: unknown;
  graduationYear: unknown;
  targetIndustries?: unknown;
  targetCities?: unknown;
  skills?: unknown;
};

export type ValidProfileData = {
  school: string;
  degree: string;
  grade: string;
  major: string;
  graduationYear: number;
  targetIndustries: string[];
  targetCities: string[];
  skills: string[];
};

export type ValidationResult<T> = { ok: true; data: T } | { ok: false; errors: string[] };

export function normalizeLoginIdentifier(value: unknown): LoginIdentifier | null {
  const raw = normalizeText(value);
  const email = raw.toLowerCase();

  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { kind: "email", value: email };
  }

  const phone = raw.replace(/[^\d]/g, "");
  if (/^1[3-9]\d{9}$/.test(phone)) {
    return { kind: "phone", value: phone };
  }

  return null;
}

export function validateOtpLoginInput(input: OtpLoginInput): ValidationResult<ValidOtpLoginData> {
  const identifier = normalizeLoginIdentifier(input.identifier);
  const code = normalizeText(input.code);
  const errors: string[] = [];

  if (!identifier) {
    errors.push("请输入有效的邮箱或手机号");
  }

  if (code !== DEMO_OTP_CODE) {
    errors.push("验证码不正确");
  }

  return errors.length > 0 || !identifier ? { ok: false, errors } : { ok: true, data: { identifier } };
}

export function validatePasswordSetupInput(input: PasswordSetupInput): ValidationResult<string | null> {
  const password = typeof input.password === "string" ? input.password : "";
  const confirmPassword = typeof input.confirmPassword === "string" ? input.confirmPassword : "";
  const errors: string[] = [];

  if (!password && !confirmPassword) {
    return { ok: true, data: null };
  }

  if (!isStrongEnoughPassword(password)) {
    errors.push("密码至少 8 位，并包含字母和数字");
  }

  if (password !== confirmPassword) {
    errors.push("两次输入的密码不一致");
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true, data: password };
}

export function validateRegistrationInput(input: RegistrationInput): ValidationResult<ValidRegistrationData> {
  const data = {
    email: normalizeText(input.email).toLowerCase(),
    password: typeof input.password === "string" ? input.password : "",
    nickname: normalizeText(input.nickname)
  };
  const confirmPassword = typeof input.confirmPassword === "string" ? input.confirmPassword : "";
  const errors: string[] = [];

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push("请输入有效邮箱");
  }

  if (!isStrongEnoughPassword(data.password)) {
    errors.push("密码至少 8 位，并包含字母和数字");
  }

  if (data.password !== confirmPassword) {
    errors.push("两次输入的密码不一致");
  }

  if (!data.nickname) {
    errors.push("昵称不能为空");
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true, data };
}

export function validateProfileInput(input: ProfileInput): ValidationResult<ValidProfileData> {
  const data = {
    school: normalizeText(input.school),
    degree: normalizeText(input.degree),
    grade: normalizeText(input.grade),
    major: normalizeText(input.major),
    graduationYear: Number(normalizeText(input.graduationYear)),
    targetIndustries: splitTags(input.targetIndustries),
    targetCities: splitTags(input.targetCities),
    skills: splitTags(input.skills)
  };
  const errors: string[] = [];

  for (const [key, label] of [
    ["school", "学校"],
    ["degree", "学历"],
    ["grade", "年级"],
    ["major", "专业"]
  ] as const) {
    if (!data[key]) {
      errors.push(`${label}不能为空`);
    }
  }

  if (!Number.isInteger(data.graduationYear) || data.graduationYear < 2020 || data.graduationYear > 2100) {
    errors.push("毕业年份不合法");
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true, data };
}

export async function buildPasswordSetupHash(identifier: string) {
  return hashPassword(`setup:${identifier}:${randomBytes(16).toString("hex")}`);
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
  return `scrypt:${salt}:${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string | null | undefined) {
  if (!storedHash) {
    return false;
  }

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
