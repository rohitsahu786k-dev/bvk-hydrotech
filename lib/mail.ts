import net from "node:net";
import tls from "node:tls";

/**
 * Minimal SMTP sender, so the site can send mail with no extra dependency.
 *
 * Configured by SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS (and optionally
 * SMTP_FROM). Port 465 (or SMTP_SECURE=true) uses an encrypted connection from the
 * start; any other port upgrades with STARTTLS. When the variables are not set, mailConfigured()
 * is false and callers log instead of sending.
 */

export interface MailMessage {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}

export function mailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

const TIMEOUT_MS = 15000;

class Reader {
  private buffer = "";
  private waiter: ((reply: { code: number; text: string }) => void) | null = null;
  private failure: ((error: Error) => void) | null = null;
  private error: Error | null = null;

  constructor(readonly socket: net.Socket) {
    socket.setEncoding("utf8");
    socket.setTimeout(TIMEOUT_MS, () => this.fail(new Error("SMTP connection timed out")));
    socket.on("data", (chunk: string) => {
      this.buffer += chunk;
      this.flush();
    });
    socket.on("error", (error) => this.fail(error));
    socket.on("close", () => this.fail(new Error("SMTP connection closed")));
  }

  private fail(error: Error) {
    if (!this.error) this.error = error;
    if (this.failure) {
      const reject = this.failure;
      this.waiter = null;
      this.failure = null;
      reject(error);
    }
  }

  private flush() {
    if (!this.waiter) return;
    const lines = this.buffer.split("\r\n");
    // A reply ends at the first line shaped "250 text" (a space after the code).
    for (let i = 0; i < lines.length - 1; i += 1) {
      if (/^\d{3} /.test(lines[i]) || /^\d{3}$/.test(lines[i])) {
        const text = lines.slice(0, i + 1).join("\n");
        this.buffer = lines.slice(i + 1).join("\r\n");
        const resolve = this.waiter;
        this.waiter = null;
        this.failure = null;
        resolve({ code: Number(lines[i].slice(0, 3)), text });
        return;
      }
    }
  }

  read(): Promise<{ code: number; text: string }> {
    if (this.error) return Promise.reject(this.error);
    return new Promise((resolve, reject) => {
      this.waiter = resolve;
      this.failure = reject;
      this.flush();
    });
  }

  write(line: string) {
    this.socket.write(`${line}\r\n`);
  }
}

async function command(reader: Reader, line: string, expect: number[]) {
  reader.write(line);
  const reply = await reader.read();
  if (!expect.includes(reply.code)) {
    throw new Error(`SMTP ${line.split(" ")[0]} failed: ${reply.text.slice(0, 200)}`);
  }
  return reply;
}

const b64 = (value: string) => Buffer.from(value, "utf8").toString("base64");
const wrap76 = (value: string) => value.replace(/(.{76})/g, "$1\r\n");

function encodeHeader(value: string) {
  return /^[\x20-\x7e]*$/.test(value) ? value : `=?UTF-8?B?${b64(value)}?=`;
}

function address(value: string) {
  const match = value.match(/<([^>]+)>/);
  return (match ? match[1] : value).trim();
}

function buildMessage(from: string, message: MailMessage, host: string) {
  const to = Array.isArray(message.to) ? message.to : [message.to];
  const boundary = `bvk_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  const headers = [
    `From: ${from}`,
    `To: ${to.join(", ")}`,
    `Subject: ${encodeHeader(message.subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${Date.now().toString(36)}.${Math.random().toString(36).slice(2)}@${host}>`,
    "MIME-Version: 1.0",
  ];
  if (message.replyTo) headers.push(`Reply-To: ${message.replyTo}`);

  let body: string;
  if (message.html) {
    headers.push(`Content-Type: multipart/alternative; boundary="${boundary}"`);
    body = [
      `--${boundary}`,
      "Content-Type: text/plain; charset=utf-8",
      "Content-Transfer-Encoding: base64",
      "",
      wrap76(b64(message.text)),
      `--${boundary}`,
      "Content-Type: text/html; charset=utf-8",
      "Content-Transfer-Encoding: base64",
      "",
      wrap76(b64(message.html)),
      `--${boundary}--`,
    ].join("\r\n");
  } else {
    headers.push("Content-Type: text/plain; charset=utf-8", "Content-Transfer-Encoding: base64");
    body = wrap76(b64(message.text));
  }

  // Base64 bodies contain no leading dots, so no dot-stuffing is needed.
  return `${headers.join("\r\n")}\r\n\r\n${body}\r\n`;
}

export async function sendMail(message: MailMessage): Promise<void> {
  const host = process.env.SMTP_HOST as string;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER as string;
  const pass = process.env.SMTP_PASS as string;
  const from = process.env.SMTP_FROM || user;
  const recipients = Array.isArray(message.to) ? message.to : [message.to];
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465;

  let socket: net.Socket =
    secure
      ? tls.connect({ host, port, servername: host })
      : net.connect({ host, port });

  let reader = new Reader(socket);
  try {
    const greeting = await reader.read();
    if (greeting.code !== 220) throw new Error(`SMTP greeting failed: ${greeting.text.slice(0, 200)}`);

    let ehlo = await command(reader, "EHLO bvkhydrotech.com", [250]);

    if (!secure) {
      if (!/STARTTLS/i.test(ehlo.text)) throw new Error("SMTP server does not offer STARTTLS");
      await command(reader, "STARTTLS", [220]);
      socket.removeAllListeners("data");
      socket.removeAllListeners("error");
      socket.removeAllListeners("close");
      socket.setTimeout(0);
      socket = tls.connect({ socket, servername: host });
      reader = new Reader(socket);
      ehlo = await command(reader, "EHLO bvkhydrotech.com", [250]);
    }

    await command(reader, `AUTH PLAIN ${b64(`\0${user}\0${pass}`)}`, [235]);
    await command(reader, `MAIL FROM:<${address(from)}>`, [250]);
    for (const recipient of recipients) {
      await command(reader, `RCPT TO:<${address(recipient)}>`, [250, 251]);
    }
    await command(reader, "DATA", [354]);
    reader.socket.write(`${buildMessage(from, message, host)}.\r\n`);
    const done = await reader.read();
    if (done.code !== 250) throw new Error(`SMTP message rejected: ${done.text.slice(0, 200)}`);
    reader.write("QUIT");
  } finally {
    socket.destroy();
  }
}
