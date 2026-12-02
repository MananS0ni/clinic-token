import { cookies } from "next/headers";
import { apply, publicView, seed, staffView } from "@/lib/queue";
import { load, save } from "@/lib/store";

const STAFF_ACTIONS = ["next", "skip", "recall", "pause", "walkin", "reset"];
const isStaff = async () => (await cookies()).get("ct_staff")?.value === "1";

export async function GET(req) {
  const s = await load();
  const staff = new URL(req.url).searchParams.has("staff");
  if (staff && !(await isStaff())) return Response.json({ error: "Login required" }, { status: 401 });
  return Response.json(staff ? staffView(s) : publicView(s));
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const { action } = body;
  if (STAFF_ACTIONS.includes(action) && !(await isStaff())) return Response.json({ error: "Login required" }, { status: 401 });
  if (action === "reset") { await save(seed()); return Response.json({ ok: true }); }
  if (!STAFF_ACTIONS.includes(action) && action !== "join") return Response.json({ error: "Unknown action" }, { status: 400 });
  const s = await load();
  const error = apply(s, action, body);
  if (error) return Response.json({ error }, { status: 400 });
  await save(s);
  return Response.json({ ok: true, n: body.n });
}
