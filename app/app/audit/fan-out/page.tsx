import { redirect } from "next/navigation";

/* Query fan-out moved into Visibility as Fan-outs: one set of predicted
   searches per tracked prompt instead of one generic question. */
export default function AuditFanOutPage() {
  redirect("/app/fan-outs");
}
