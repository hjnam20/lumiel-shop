import { connection } from "next/server";
import { readPrices } from "@/lib/server/prices";

export async function GET() {
  await connection();
  try {
    return Response.json(await readPrices());
  } catch (error) {
    console.error(error);
    return Response.json({ message: "가격을 읽지 못했습니다." }, { status: 500 });
  }
}
