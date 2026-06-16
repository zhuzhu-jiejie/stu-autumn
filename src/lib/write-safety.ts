import { Prisma } from "@prisma/client";

type WriteConflict = {
  status: 409;
  message: string;
};

export function mapPrismaWriteConflict(error: unknown): WriteConflict | null {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    return {
      status: 409,
      message: "记录已存在，请刷新后查看最新状态"
    };
  }

  return null;
}
