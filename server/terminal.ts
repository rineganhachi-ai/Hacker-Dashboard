import { WebSocketServer, WebSocket } from "ws";
import { spawn, ChildProcessWithoutNullStreams } from "child_process";
import type { Server } from "http";

interface Session {
  ws: WebSocket;
  shell: ChildProcessWithoutNullStreams;
}

const sessions = new Map<WebSocket, Session>();

export function setupTerminalWebSocket(server: Server) {
  const wss = new WebSocketServer({ server, path: "/ws/terminal" });

  wss.on("connection", (ws: WebSocket) => {
    // Deteksi OS — pakai PowerShell di Windows, bash di Linux/Mac
    const isWindows = process.platform === "win32";
    const shellCmd = isWindows ? "powershell.exe" : "bash";
    const shellArgs = isWindows ? ["-NoLogo", "-NoExit", "-Command", "-"] : [];

    const shell = spawn(shellCmd, shellArgs, {
      env: process.env,
      cwd: process.env.USERPROFILE || process.env.HOME || "/",
    });

    sessions.set(ws, { ws, shell });

    // Kirim pesan sambutan
    const platform = isWindows ? "PowerShell (Windows)" : "Bash (Linux/Mac)";
    ws.send(
      JSON.stringify({
        type: "output",
        data: `\x1b[32m╔══════════════════════════════════════╗\r\n║   NEXUS_CORE :: TERMINAL AKTIF       ║\r\n║   Shell: ${platform.padEnd(26)}║\r\n╚══════════════════════════════════════╝\x1b[0m\r\n`,
      }),
    );

    // Stream stdout → browser
    shell.stdout.on("data", (data: Buffer) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "output", data: data.toString() }));
      }
    });

    // Stream stderr → browser
    shell.stderr.on("data", (data: Buffer) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: "output",
            data: `\x1b[31m${data.toString()}\x1b[0m`,
          }),
        );
      }
    });

    // Shell ditutup
    shell.on("close", (code) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: "output",
            data: `\r\n\x1b[33m[NEXUS] Shell ditutup (exit: ${code})\x1b[0m\r\n`,
          }),
        );
        ws.send(JSON.stringify({ type: "closed" }));
      }
      sessions.delete(ws);
    });

    shell.on("error", (err) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: "output",
            data: `\r\n\x1b[31m[ERROR] Gagal start shell: ${err.message}\x1b[0m\r\n`,
          }),
        );
      }
    });

    // Terima pesan dari browser
    ws.on("message", (raw) => {
      try {
        const msg = JSON.parse(raw.toString());

        if (msg.type === "input" && typeof msg.data === "string") {
          if (shell.stdin.writable) {
            // Tambahkan newline agar perintah langsung dieksekusi
            shell.stdin.write(msg.data + "\n");
          }
        }

        if (msg.type === "kill") {
          shell.kill();
        }
      } catch {
        // abaikan pesan tidak valid
      }
    });

    // Client disconnect
    ws.on("close", () => {
      if (!shell.killed) shell.kill();
      sessions.delete(ws);
    });

    ws.on("error", () => {
      if (!shell.killed) shell.kill();
      sessions.delete(ws);
    });
  });

  return wss;
}
import { WebSocketServer, WebSocket } from "ws";
import { spawn, ChildProcessWithoutNullStreams } from "child_process";
import type { Server } from "http";

interface Session {
  ws: WebSocket;
  shell: ChildProcessWithoutNullStreams;
}

const sessions = new Map<WebSocket, Session>();

export function setupTerminalWebSocket(server: Server) {
  const wss = new WebSocketServer({ server, path: "/ws/terminal" });

  wss.on("connection", (ws: WebSocket) => {
    // Deteksi OS — pakai PowerShell di Windows, bash di Linux/Mac
    const isWindows = process.platform === "win32";
    const shellCmd = isWindows ? "powershell.exe" : "bash";
    const shellArgs = isWindows ? ["-NoLogo", "-NoExit", "-Command", "-"] : [];

    const shell = spawn(shellCmd, shellArgs, {
      env: process.env,
      cwd: process.env.USERPROFILE || process.env.HOME || "/",
    });

    sessions.set(ws, { ws, shell });

    // Kirim pesan sambutan
    const platform = isWindows ? "PowerShell (Windows)" : "Bash (Linux/Mac)";
    ws.send(
      JSON.stringify({
        type: "output",
        data: `\x1b[32m╔══════════════════════════════════════╗\r\n║   NEXUS_CORE :: TERMINAL AKTIF       ║\r\n║   Shell: ${platform.padEnd(26)}║\r\n╚══════════════════════════════════════╝\x1b[0m\r\n`,
      }),
    );

    // Stream stdout → browser
    shell.stdout.on("data", (data: Buffer) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "output", data: data.toString() }));
      }
    });

    // Stream stderr → browser
    shell.stderr.on("data", (data: Buffer) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: "output",
            data: `\x1b[31m${data.toString()}\x1b[0m`,
          }),
        );
      }
    });

    // Shell ditutup
    shell.on("close", (code) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: "output",
            data: `\r\n\x1b[33m[NEXUS] Shell ditutup (exit: ${code})\x1b[0m\r\n`,
          }),
        );
        ws.send(JSON.stringify({ type: "closed" }));
      }
      sessions.delete(ws);
    });

    shell.on("error", (err) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: "output",
            data: `\r\n\x1b[31m[ERROR] Gagal start shell: ${err.message}\x1b[0m\r\n`,
          }),
        );
      }
    });

    // Terima pesan dari browser
    ws.on("message", (raw) => {
      try {
        const msg = JSON.parse(raw.toString());

        if (msg.type === "input" && typeof msg.data === "string") {
          if (shell.stdin.writable) {
            // Tambahkan newline agar perintah langsung dieksekusi
            shell.stdin.write(msg.data + "\n");
          }
        }

        if (msg.type === "kill") {
          shell.kill();
        }
      } catch {
        // abaikan pesan tidak valid
      }
    });

    // Client disconnect
    ws.on("close", () => {
      if (!shell.killed) shell.kill();
      sessions.delete(ws);
    });

    ws.on("error", () => {
      if (!shell.killed) shell.kill();
      sessions.delete(ws);
    });
  });

  return wss;
}
