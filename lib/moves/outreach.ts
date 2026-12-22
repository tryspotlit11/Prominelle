import nodemailer from "nodemailer";
import type { User } from "@supabase/supabase-js";
import { findClient } from "@/lib/clients";
import { MoveInputError, recheckMove, trackTargets } from "./actions";
import { outreachPage } from "./contact";
import { claimOutreach, getMove, updateMove } from "./store";

function mailboxFor(user: User) {
  const { OUTREACH_ACCOUNT_EMAIL, OUTREACH_SMTP_HOST, OUTREACH_SMTP_PORT, OUTREACH_SMTP_USER, OUTREACH_SMTP_PASSWORD, OUTREACH_FROM_EMAIL } = process.env;
  const port = Number(OUTREACH_SMTP_PORT || 587);
  if (!user.email_confirmed_at || !OUTREACH_ACCOUNT_EMAIL || user.email?.toLowerCase() !== OUTREACH_ACCOUNT_EMAIL.toLowerCase()) return null;
  if (!OUTREACH_SMTP_HOST || !OUTREACH_SMTP_USER || !OUTREACH_SMTP_PASSWORD || !OUTREACH_FROM_EMAIL || ![465, 587].includes(port)) return null;
  return {
    from: OUTREACH_FROM_EMAIL,
    options: {
      host: OUTREACH_SMTP_HOST,
      port,
      secure: port === 465,
      requireTLS: port === 587,
      auth: { user: OUTREACH_SMTP_USER, pass: OUTREACH_SMTP_PASSWORD },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 12_000,
    },
  };
}

export function outreachSender(user: User): string | null {
  return mailboxFor(user)?.from ?? null;
}

export async function sendMoveEmail(id: string, user: User, fields: { to?: unknown; subject?: unknown; message?: unknown }) {
  const move = await getMove(id, user.id);
  if (!move) return null;
  if (move.outreach?.sentAt) return move;
  if (move.outreach) throw new MoveInputError("Check your mailbox for this email before trying to send it again.");
  if (!outreachPage(move) || !move.draft?.email || !["new", "in_progress"].includes(move.status)) {
    throw new MoveInputError("This move has no outreach email ready to send.");
  }
  const mailbox = mailboxFor(user);
  if (!mailbox) throw new MoveInputError("One-click sending needs a connected outreach mailbox.");

  const to = typeof fields.to === "string" ? fields.to.trim() : "";
  const subject = typeof fields.subject === "string" ? fields.subject.trim() : "";
  const message = typeof fields.message === "string" ? fields.message.trim() : "";
  if (to.length > 254 || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(to)) {
    throw new MoveInputError("Enter one email address for this site.");
  }
  if (!subject || subject.length > 160 || /[\r\n]/.test(subject) || !message || message.length > 2500) {
    throw new MoveInputError("Add a subject and a short email.");
  }
  if (/\[the correct fact\]/i.test(message)) throw new MoveInputError("Fill in the correct fact before sending.");

  /* sent isn't listed: the bet freezes when their page names you (applyCheck) */
  const pitch = move.type === "cited_page";
  const outreach = { to, attemptedAt: new Date().toISOString() };
  if (!(await claimOutreach(id, user.id, outreach))) {
    const current = await getMove(id, user.id);
    if (current?.outreach?.sentAt) return current;
    throw new MoveInputError("This email may already be sending. Refresh the move to check.");
  }

  try {
    await nodemailer.createTransport(mailbox.options).sendMail({
      from: mailbox.from,
      to,
      subject,
      text: message,
    });
  } catch (err) {
    const smtp = err as { responseCode?: number; command?: string; code?: string };
    if ((smtp.responseCode && smtp.responseCode >= 400 && smtp.responseCode < 600) || smtp.command === "CONN" || smtp.code === "EAUTH") {
      await updateMove(id, user.id, { outreach: null });
      throw new MoveInputError("The mailbox rejected this send. Check the address or mailbox settings and try again.");
    }
    throw new MoveInputError("We couldn't confirm the send. Check your mailbox before sending again.");
  }

  const sent = await updateMove(id, user.id, {
    outreach: { ...outreach, sentAt: new Date().toISOString() },
    ...(pitch ? { status: "measuring", bet: null, started_at: null, check_result: null } : {}),
  });
  if (!sent || !pitch) return sent;
  await trackTargets(sent, await findClient(user.id, sent.domain).catch(() => null));
  return await recheckMove(id, user.id).catch(() => null) ?? sent;
}
