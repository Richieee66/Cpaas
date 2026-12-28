// Protocol Explorer Enhanced · index-4NePqLyW.js · extracted network renderer and mail timelines.
const __vite__mapDeps = (i, m = __vite__mapDeps, d = (m.f || (m.f = ["assets/es-C9vklYn6.js", "assets/shared-CAKwAg2C.js", "assets/pt-J1dFf1-g.js", "assets/fr-QqmZdpVw.js", "assets/de-HYTLkJDz.js", "assets/tr-EKtCvHjH.js", "assets/id-CDETR5_t.js", "assets/hi-Bnsh4qCD.js", "assets/ar-SjO31DnI.js", "assets/he-Dd-kXJJK.js"]))) => i.map(i => d[i]);
const f = "192.168.1.10";
const Me = 14;
const De = 20;
const He = 20;
const _t = 22;
const K = 1460;
const N = e => `${e.toFixed(3)}s`;
const be = e => Math.max(60, Me + De + He + e);
const ia = e => Me + De + He + _t + e;
const ye = (...e) => e.reduce((t, s) => t + s.length + 2, 0);
const wt = e => e >= 1024 ? `${(e / 1024).toFixed(1)} KB` : `${e} B`;
const Ze = e => Math.ceil(e / K);
const it = (e, t = 1) => t > 1 ? wt(e) : `${e} B`;
const u = (e, t, s, a, n, o, r = {}) => ({ type: "packet", from: e, to: t, color: s, label: a, payload: n, row: o, ...r });
function $e(e, t, s, a) { return { a: e, b: s, ports: n => n === e ? { sport: t, dport: a } : { sport: a, dport: t } }; }
const O = (e, t, s, a, n = {}) => ({ tcp: { ...e.ports(t), flags: s, data: a, ...n } });
const la = 12;
function Je({ from: e = "client", to: t = "web", src: s = f, dst: a, sport: n, dport: o, t: r, quick: i = !0, linux: l = !1 }) { const c = (w, k, g, T, v, I) => ({ time: N(w), src: k, dst: g, proto: "TCP", info: T, len: `${v} B`, wire: I }), h = w => i ? [] : w, d = $e(s, n, a, o), y = l ? la : 0; return [u(e, t, "green", "SYN", h(["seq=0"]), c(r[0], s, a, `${n} → ${o} [SYN] Seq=0`, l ? 74 : 66, O(d, s, "S")), { quick: i }), u(t, e, "green", "SYN-ACK", h(["seq=0 ack=1"]), c(r[1], a, s, `${o} → ${n} [SYN, ACK] Seq=0 Ack=1`, l ? 74 : 66, O(d, a, "SA")), { quick: i }), u(e, t, "green", "ACK", h(["seq=1 ack=1"]), c(r[2], s, a, `${n} → ${o} [ACK] Seq=1 Ack=1`, be(y), O(d, s, "A")), { quick: i })]; }
const oi = 2862;
const ri = e => ({ tls: [{ type: "handshake", legacy: !0, length: 512, hello: { type: 1, name: "Client Hello", note: "What this client supports. Its exact contents vary from client to client; this is an example.", fields: [["Server name (SNI)", e], ["Versions offered", "TLS 1.3, TLS 1.2"], ["Key share", "X25519"], ["Padding", "up to 512 bytes"]] } }] });
const ii = (e = "X25519", t = 122) => ({ tls: [{ type: "handshake", length: t, hello: { type: 2, name: "Server Hello", note: "The server’s choices and its key share.", fields: [["Version", "TLS 1.3"], ["Cipher suite", "TLS_AES_128_GCM_SHA256"], ["Key share", e]] } }, { type: "ccs", length: 1 }, { type: "appdata", length: 2724, inner: { what: "Encrypted Extensions, Certificate (the chain), Certificate Verify (the signature), Finished" } }] });
const ca = { tls: [{ type: "ccs", length: 1 }, { type: "appdata", length: 53, inner: { what: "Finished: a check value over the whole handshake" } }] };
const da = (e, t) => ({ tls: [{ type: "appdata", length: ye(...e) + 17, inner: { what: t, text: e } }] });
const li = (e, t) => ({ tls: [{ type: "appdata", length: e + 17, inner: { what: t } }] });
function rn({ from: e = "client", to: t = "web", src: s = f, dst: a, sni: n, sport: o, dport: r, t: i, linux: l = !1 }) { const c = (w, k, g, T, v, I) => ({ time: N(w), src: k, dst: g, proto: "TLSv1.3", info: T, len: v, wire: I }), h = $e(s, o, a, r), d = l ? la : 0, y = oi + 2 * (Me + De + He + d); return [u(e, t, "teal", "CLIENT HELLO", [], c(i[0], s, a, `Client Hello (SNI=${n})`, `${517 + Me + De + He + d} B`, O(h, s, "PA", ri(n))), { quick: !0 }), u(t, e, "teal", "SERVER HELLO", [], c(i[1], a, s, "Server Hello + encrypted handshake, 2 segments", wt(y), O(h, a, "PA", ii())), { quick: !0 }), u(e, t, "teal", "FINISHED", [], c(i[2], s, a, "Change Cipher Spec, Finished (encrypted)", `${64 + Me + De + He + d} B`, O(h, s, "PA", ca)), { quick: !0 })]; }
const D = "203.0.113.25";
const Gs = "8.8.8.8";
const fe = "198.51.100.25";
const Ei = $e(f, 52900, D, 465);
const ki = $e(D, 41522, fe, 25);
function ae(e, t, s, a, n, o = !0) { const r = t === fe || s === fe, i = r ? ki : Ei, l = n.message ? n.message + Ai : ye(...n), c = n.message ? `${n.what}, then a line holding only “.”` : "SMTP", h = o ? n.message ? li(l, c) : da(n, c) : { text: n, name: "SMTP" }; return { time: N(e), src: t, dst: s, proto: o ? "SMTP (TLS)" : "SMTP", info: a, len: `${(o ? ia(l) : be(l)) + (r ? la : 0)} B`, wire: O(i, t, "PA", h) }; }
const Ys = { sport: 44210, edns: { size: 1232 } };
const Ws = (e, t, s, a, n, o) => ({ time: N(e), src: t, dst: s, proto: "DNS", info: a, len: `${n} B`, wire: { udp: t === D ? { sport: Ys.sport, dport: 53, data: { dns: { rd: !0, edns: Ys.edns, ...o } } } : { sport: 53, dport: Ys.sport, data: { dns: { response: !0, rd: !0, ra: !0, edns: Ys.edns, exampleTtl: !0, ...o } } } } });
const ke = { locked: !0 };
const _n = 316;
const ks = 1316;
const Ai = ye(".");
const xi = ["220 smtp.example.com ESMTP Postfix"];
const $i = ["EHLO alice-laptop"];
const Li = ["250-smtp.example.com", "250-PIPELINING", "250-SIZE 52428800", "250-AUTH PLAIN LOGIN", "250-ENHANCEDSTATUSCODES", "250-8BITMIME", "250 SMTPUTF8"];
const Pi = ["AUTH PLAIN ••••••"];
const Ci = ["235 2.7.0 Authentication successful"];
const Ri = ["MAIL FROM:<alice@example.com>", "RCPT TO:<bob@example.org>", "DATA"];
const Ja = ["250 2.1.0 Ok", "250 2.1.5 Ok", "354 End data with <CR><LF>.<CR><LF>"];
const Ii = ["250 2.0.0 Ok: queued as 4A1F2C3D9E"];
const Oi = ["220 mx.example.org ESMTP Postfix"];
const eo = ["EHLO smtp.example.com"];
const zo = ["250-mx.example.org", "250-PIPELINING", "250-SIZE 52428800", "250-STARTTLS", "250-ENHANCEDSTATUSCODES", "250-8BITMIME", "250 SMTPUTF8"];
const Ni = ["STARTTLS"];
const qi = ["220 2.0.0 Ready to start TLS"];
const Mi = zo.filter(e => e !== "250-STARTTLS");
const Di = [`MAIL FROM:<alice@example.com> SIZE=${ks}`, "RCPT TO:<bob@example.org>", "DATA"];
const Hi = ["250 2.0.0 Ok: queued as 7B3E9F01A2"];
const _i = { id: "smtp", name: "SMTP", title: "Sending Email", layer: 7, nodes: ["client", "router", "internet", "dns", "web", "mx"], latency: { "client-web": .015, "web-dns": .005, "web-mx": .02 }, lifelines: ["client", "web", "dns", "mx"], labels: { web: ["smtp.example.com", D], mx: ["mx.example.org", fe] }, legend: [["green", "TCP"], ["teal", "TLS handshake"], ["amber", "SMTP command"], ["violet", "SMTP reply"], ["blue", "DNS"]], overview: { full: "Simple Mail Transfer Protocol", description: "SMTP moves email: from your mail app to your provider’s server, and from that server to the recipient’s. It is a conversation of short text commands, each answered with a three-digit reply code. Reading mail is a different job, done with IMAP or POP3.", facts: [["Layer", "Application (Layer 7)"], ["Ports", "465/587 submit, 25 relay"], ["Transport", "TCP, usually with TLS"], ["Commands", "EHLO, MAIL, RCPT, DATA"], ["Replies", "2xx ok, 3xx go on, 4/5xx error"], ["Defined In", "RFC 5321, RFC 6409"]] }, outro: { title: "Mail delivered", desc: "Two hops, one message", text: "Alice’s app handed the message to her provider over an encrypted, logged-in connection. The provider found Bob’s mail server in DNS and relayed it there, upgrading that link to TLS. It now waits in Bob’s mailbox until he reads it with IMAP or POP3.", facts: [["Hops", "Laptop → provider → Bob’s"], ["Submission", "Port 465, TLS, login"], ["Relay", "Port 25, STARTTLS"], ["Checks at Bob’s", "SPF, DKIM, DMARC"]] }, start: { nodes: ["client"], frame: "client" }, steps: [{ title: "Connect Securely", desc: "Port 465, TLS from the start", detail: "Alice presses Send. Her mail app connects to her provider’s submission server, smtp.example.com, on port 465. On this port TLS starts immediately, so the whole SMTP conversation, including her password, is encrypted.", facts: [["Server", "smtp.example.com:465"], ["Security", "TLS from the start"], ["Then", "SMTP inside TLS"]], events: [{ type: "show", nodes: ["router", "internet", "web"], frame: "path" }, ...Je({ dst: D, sport: 52900, dport: 465, t: [0, .015, .03] }), ...rn({ dst: D, sni: "smtp.example.com", sport: 52900, dport: 465, t: [.03, .045, .062] })] }, { title: "Greeting & Login", desc: "EHLO, then AUTH", detail: "The server greets with code 220. The app says EHLO and the server lists what it supports, including AUTH. The app logs in with AUTH PLAIN (user name and password, base64-encoded) and gets 235: authenticated.", facts: [["Greeting", "220 … ESMTP"], ["Capabilities", "AUTH, PIPELINING, SIZE …"], ["Login result", "235 2.7.0"]], events: [u("web", "client", "violet", "220", ["220 smtp.example.com ESMTP"], ae(.077, D, f, "220 smtp.example.com ESMTP Postfix", xi), ke), u("client", "web", "amber", "EHLO", ["EHLO alice-laptop"], ae(.092, f, D, "EHLO alice-laptop", $i), ke), u("web", "client", "violet", "250", ["250-PIPELINING", "250-AUTH PLAIN LOGIN …"], ae(.107, D, f, "250 capabilities (PIPELINING, SIZE, AUTH …)", Li), ke), u("client", "web", "amber", "AUTH", ["AUTH PLAIN AGFsaWNlAHNl…", "user and password, base64"], ae(.122, f, D, "AUTH PLAIN (credentials)", Pi), ke), u("web", "client", "violet", "235", ["235 2.7.0 Authentication", "successful"], ae(.137, D, f, "235 2.7.0 Authentication successful", Ci), ke)] }, { title: "Send the Message", desc: "Envelope, then content", detail: "MAIL FROM and RCPT TO are the envelope: sender and recipient. PIPELINING lets all three commands share one packet. After 354 comes the message, ended by a line holding just a dot.", facts: [["Envelope", "alice@ → bob@example.org"], ["Content ends", "A line with only “.”"], ["Result", "250 Ok: queued"]], events: [u("client", "web", "amber", "MAIL · RCPT · DATA", ["MAIL FROM:<alice@example.com>", "RCPT TO:<bob@example.org>", "DATA"], ae(.152, f, D, "MAIL FROM, RCPT TO, DATA (pipelined)", Ri), ke), u("web", "client", "violet", "250 · 250 · 354", ["250 2.1.0 Ok · 250 2.1.5 Ok", "354 End data with", "<CR><LF>.<CR><LF>"], ae(.167, D, f, "250 Ok, 250 Ok, 354 End data with <CR><LF>.<CR><LF>", Ja), ke), u("client", "web", "amber", "MESSAGE", ["Subject: Lunch on Friday?", "… message …", "."], ae(.182, f, D, `Message (${_n} bytes), then “.”`, { message: _n, what: `Alice’s message (${_n} bytes)` }), ke), u("web", "client", "violet", "250 QUEUED", ["250 2.0.0 Ok: queued", "as 4A1F2C3D9E"], ae(.2, D, f, "250 2.0.0 Ok: queued as 4A1F2C3D9E", Ii), ke)] }, { title: "Find Bob’s Server", desc: "An MX lookup in DNS", detail: "Alice’s provider now has to deliver to example.org. It asks DNS for that domain’s MX record, which names the server that accepts its mail, then looks up that server’s address.", facts: [["MX record", "10 mx.example.org"], ["Address", "A 198.51.100.25"], ["Asked by", "Alice’s provider"]], events: [{ type: "show", nodes: ["dns"], frame: "mailhost" }, u("web", "dns", "blue", "DNS QUERY", ["MX? example.org"], Ws(.205, D, Gs, "Standard query MX example.org", 82, { id: 28165, q: ["example.org", "MX"] })), u("dns", "web", "blue", "DNS REPLY", ["example.org MX 10", "mx.example.org"], Ws(.21, Gs, D, "Standard query response MX 10 mx.example.org", 101, { id: 28165, q: ["example.org", "MX"], an: [["example.org", "MX", 3600, [10, "mx.example.org"]]] })), u("web", "dns", "blue", "DNS QUERY", ["A? mx.example.org"], Ws(.215, D, Gs, "Standard query A mx.example.org", 85, { id: 8146, q: ["mx.example.org", "A"] })), u("dns", "web", "blue", "DNS REPLY", ["mx.example.org", "A 198.51.100.25"], Ws(.22, Gs, D, "Standard query response A 198.51.100.25", 101, { id: 8146, q: ["mx.example.org", "A"], an: [["mx.example.org", "A", 3600, "198.51.100.25"]] }))] }, { title: "Server to Server", desc: "Port 25, upgraded with STARTTLS", detail: "The provider connects to mx.example.org on port 25. This conversation starts in plain text: the greeting and EHLO reply advertise STARTTLS, the provider asks for it, gets 220 and both sides switch to TLS.", facts: [["Server", "mx.example.org:25"], ["Starts as", "Plain text"], ["Upgrade", "STARTTLS → 220 → TLS"]], events: [{ type: "show", nodes: ["mx"], frame: "full" }, ...Je({ from: "web", to: "mx", src: D, dst: fe, sport: 41522, dport: 25, t: [.225, .245, .265], linux: !0 }), u("mx", "web", "violet", "220", ["220 mx.example.org ESMTP"], ae(.285, fe, D, "220 mx.example.org ESMTP Postfix", Oi, !1)), u("web", "mx", "amber", "EHLO", ["EHLO smtp.example.com"], ae(.305, D, fe, "EHLO smtp.example.com", eo, !1)), u("mx", "web", "violet", "250", ["250-PIPELINING", "250-STARTTLS …"], ae(.325, fe, D, "250 capabilities (PIPELINING, STARTTLS …)", zo, !1)), u("web", "mx", "amber", "STARTTLS", ["STARTTLS"], ae(.345, D, fe, "STARTTLS", Ni, !1)), u("mx", "web", "violet", "220", ["220 2.0.0 Ready to", "start TLS"], ae(.365, fe, D, "220 2.0.0 Ready to start TLS", qi, !1)), ...rn({ from: "web", to: "mx", src: D, dst: fe, sni: "mx.example.org", sport: 41522, dport: 25, t: [.385, .405, .427], linux: !0 })] }, { title: "Deliver", desc: "The same transaction again", detail: "With TLS on, the provider repeats EHLO, then the envelope and the message, now with a DKIM signature and a Received header added. Bob’s server checks SPF, DKIM and DMARC and accepts it.", facts: [["Login needed", "No (server to server)"], ["Message", "1,316 bytes (signed)"], ["Result", "250 Ok: queued"]], events: [u("web", "mx", "amber", "EHLO", ["EHLO smtp.example.com"], ae(.427, D, fe, "EHLO smtp.example.com", eo), ke), u("mx", "web", "violet", "250", ["250-PIPELINING", "250-SIZE …"], ae(.447, fe, D, "250 capabilities (PIPELINING, SIZE …)", Mi), ke), u("web", "mx", "amber", "MAIL · RCPT · DATA", ["MAIL FROM:<alice@example.com>", "RCPT TO:<bob@example.org>", "DATA"], ae(.467, D, fe, `MAIL FROM (SIZE=${ks}), RCPT TO, DATA`, Di), ke), u("mx", "web", "violet", "250 · 250 · 354", ["250 2.1.0 Ok · 250 2.1.5 Ok", "354 End data with", "<CR><LF>.<CR><LF>"], ae(.487, fe, D, "250 Ok, 250 Ok, 354 End data with <CR><LF>.<CR><LF>", Ja), ke), u("web", "mx", "amber", "MESSAGE", ["DKIM-Signature: …", "… message …", "."], ae(.507, D, fe, `Message (${ks.toLocaleString("en-US")} bytes), then “.”`, { message: ks, what: `The signed message (${ks.toLocaleString("en-US")} bytes)` }), ke), u("mx", "web", "violet", "250 QUEUED", ["250 2.0.0 Ok: queued", "as 7B3E9F01A2"], ae(.538, fe, D, "250 2.0.0 Ok: queued as 7B3E9F01A2", Hi), ke), { type: "note", at: "mx", text: "IN BOB’S MAILBOX", tone: "green" }] }] };
const ue = "198.51.100.143";
const Jo = $e(f, 53140, ue, 993);
const ze = (...e) => e;
const Ve = (e, t, s, a, n) => ({ time: N(e), src: t, dst: s, proto: "IMAP (TLS)", info: a, len: `${ia(ye(...n))} B`, wire: O(Jo, t, "PA", da(n, "IMAP")) });
const Ue = { locked: !0 };
const Ui = ze("* OK [CAPABILITY IMAP4rev1 IDLE LITERAL+ AUTH=PLAIN] Service ready");
const Bi = ze("a1 LOGIN bob ••••••");
const Gi = ze("a1 OK LOGIN completed");
const Yi = ze("a2 SELECT INBOX");
const Wi = ze("* FLAGS (\\Answered \\Flagged \\Deleted \\Seen \\Draft)", "* OK [PERMANENTFLAGS (\\Answered \\Flagged \\Deleted \\Seen \\Draft \\*)] Flags permitted", "* 2 EXISTS", "* 0 RECENT", "* OK [UNSEEN 2] Message 2 is first unseen", "* OK [UIDVALIDITY 1700000000] UIDs valid", "* OK [UIDNEXT 3] Predicted next UID", "a2 OK [READ-WRITE] SELECT completed");
const ji = ze("a3 FETCH 2 BODY[]");
const Ps = ye("* 2 FETCH (FLAGS (\\Seen) BODY[] {3216}") + 3216 + ye(")", "a3 OK FETCH completed") + _t;
const Vi = Ps + Ze(Ps) * (Me + De + He);
const Xi = { id: "imap", name: "IMAP", title: "Mail That Stays in Sync", layer: 7, nodes: ["client", "router", "internet", "web"], latency: { "client-web": .015 }, labels: { web: ["imap.example.org", ue] }, legend: [["green", "TCP"], ["teal", "TLS handshake"], ["amber", "IMAP command"], ["violet", "IMAP response"], [null, "Data ACKs not shown"]], overview: { full: "Internet Message Access Protocol", description: "IMAP lets mail apps work with a mailbox that stays on the server. Folders, read and flagged marks and deletions are kept there, so a phone, a laptop and webmail all see the same mailbox. The server can also tell an app about new mail as it arrives.", facts: [["Layer", "Application (Layer 7)"], ["Ports", "993 (TLS), 143 (STARTTLS)"], ["Transport", "TCP"], ["Model", "Mail stays on the server"], ["Syncs", "Folders and flags"], ["Defined In", "RFC 9051, RFC 3501"]] }, outro: { title: "Mailbox in sync", desc: "Read once, read everywhere", text: "Bob’s app opened his inbox, read a message, which marked it \\Seen on the server for all his devices, and then waited with IDLE until the server announced new mail. Nothing was deleted: the server still holds everything.", facts: [["Messages", "2, then 3 (new mail)"], ["Read mark", "\\Seen, stored on server"], ["New mail", "Pushed during IDLE"], ["Port", "993, TLS from the start"]] }, start: { nodes: ["client"], frame: "client" }, steps: [{ title: "Connect Securely", desc: "Port 993, TLS from the start", detail: "Bob’s app connects to imap.example.org on port 993, where TLS starts right away. The server greets with an untagged “* OK” line that also lists its capabilities, such as IDLE.", facts: [["Server", "imap.example.org:993"], ["Security", "TLS from the start"], ["Greeting", "* OK [CAPABILITY …]"]], events: [{ type: "show", nodes: ["router", "internet", "web"], frame: "path" }, ...Je({ dst: ue, sport: 53140, dport: 993, t: [0, .015, .03] }), ...rn({ dst: ue, sni: "imap.example.org", sport: 53140, dport: 993, t: [.03, .045, .062] }), u("web", "client", "violet", "* OK", ["* OK [CAPABILITY IMAP4rev1", "IDLE …] Service ready"], Ve(.077, ue, f, "* OK [CAPABILITY …] Service ready", Ui), Ue)] }, { title: "Log In", desc: "Commands carry tags", detail: "Every command starts with a tag the app chooses, like a1, and the server ends its answer with the same tag. That way several commands can be in flight and each reply is matched up. Lines starting with * are untagged data.", facts: [["Command", "a1 LOGIN bob ••••"], ["Reply", "a1 OK LOGIN completed"], ["Tags", "Match replies to commands"]], events: [u("client", "web", "amber", "a1 LOGIN", ["a1 LOGIN bob ••••••"], Ve(.092, f, ue, "a1 LOGIN (user and password)", Bi), Ue), u("web", "client", "violet", "a1 OK", ["a1 OK LOGIN completed"], Ve(.107, ue, f, "a1 OK LOGIN completed", Gi), Ue)] }, { title: "Open the Inbox", desc: "SELECT a folder", detail: "SELECT INBOX opens the folder. The server reports the message count, the flags it supports and the first unread message, then confirms the folder is open read-write.", facts: [["Messages", "* 2 EXISTS"], ["First unread", "Message 2"], ["Access", "[READ-WRITE]"]], events: [u("client", "web", "amber", "a2 SELECT", ["a2 SELECT INBOX"], Ve(.122, f, ue, "a2 SELECT INBOX", Yi), Ue), u("web", "client", "violet", "a2 OK", ["* 2 EXISTS", "* OK [UNSEEN 2]", "a2 OK [READ-WRITE]"], Ve(.137, ue, f, "* 2 EXISTS … a2 OK [READ-WRITE] SELECT completed", Wi), Ue)] }, { title: "Read a Message", desc: "FETCH, and the \\Seen flag", detail: "FETCH 2 BODY[] downloads message 2 (three TCP segments). That sets its \\Seen flag on the server, so it shows as read on Bob’s phone too, and the message stays there.", facts: [["Command", "a3 FETCH 2 BODY[]"], ["Flag set", "\\Seen (on the server)"], ["Sent as", "3 TCP segments"]], events: [u("client", "web", "amber", "a3 FETCH", ["a3 FETCH 2 BODY[]"], Ve(.152, f, ue, "a3 FETCH 2 BODY[]", ji), Ue), u("web", "client", "violet", "MESSAGE", ["* 2 FETCH (FLAGS (\\Seen)", "BODY[] {3216} …)", "a3 OK FETCH completed"], { time: N(.167), src: ue, dst: f, proto: "IMAP (TLS)", info: `* 2 FETCH (FLAGS (\\Seen) BODY[] …), ${Ze(Ps)} segments`, len: it(Vi, Ze(Ps)), wire: O(Jo, ue, "PA", { tls: [{ type: "appdata", length: Ps - 5, inner: { what: "* 2 FETCH (FLAGS (\\Seen) BODY[] {3216}, the 3,216-byte message, then a3 OK FETCH completed" } }] }) }, Ue), { type: "note", at: "web", text: "STILL ON SERVER · \\SEEN", tone: "green" }] }, { title: "Wait for New Mail", desc: "IDLE: the server pushes", detail: "IDLE tells the server “let me know when something changes”. About 42 seconds later Alice’s message arrives and the server pushes “* 3 EXISTS” straight away. The app ends IDLE with DONE and can fetch the new mail.", facts: [["Command", "a4 IDLE"], ["Server says", "* 3 EXISTS (new mail)"], ["Ended by", "DONE"]], events: [u("client", "web", "amber", "a4 IDLE", ["a4 IDLE"], Ve(.182, f, ue, "a4 IDLE", ze("a4 IDLE")), Ue), u("web", "client", "violet", "+ idling", ["+ idling"], Ve(.197, ue, f, "+ idling", ze("+ idling")), Ue), { type: "note", at: "web", text: "NEW MAIL ARRIVED", tone: "navy" }, u("web", "client", "violet", "* 3 EXISTS", ["* 3 EXISTS", "* 1 RECENT"], Ve(42.515, ue, f, "* 3 EXISTS, * 1 RECENT", ze("* 3 EXISTS", "* 1 RECENT")), Ue), u("client", "web", "amber", "DONE", ["DONE"], Ve(42.53, f, ue, "DONE", ze("DONE")), Ue), u("web", "client", "violet", "a4 OK", ["a4 OK IDLE terminated"], Ve(42.545, ue, f, "a4 OK IDLE terminated", ze("a4 OK IDLE terminated")), Ue)] }] };
const Ht = [{ code: "zh", html: "zh-CN" }];
let yn = "en";
let os = null;
const Ll = (e, t) => t ? e.replace(/\{(\w+)\}/g, (s, a) => a in t ? t[a] : s) : e;
function b(e, t) { if (typeof e != "string" || !e)
    return e; let s = e; if (os) {
    const a = os.strings[e];
    if (a !== void 0)
        s = a;
    else
        for (const [n, o] of os.patterns)
            if (n.test(e)) {
                s = e.replace(n, o);
                break;
            }
} return s = Ll(s, t), os?.post ? os.post(s) : s; }
const At = e => e.toLocaleUpperCase(Ht.find(t => t.code === yn).html);
function Cl(e) { e.querySelectorAll("[data-t]").forEach(t => { const s = b(t.dataset.t); t.textContent = t.hasAttribute("data-t-upper") ? At(s) : s; }), e.querySelectorAll("[data-t-title]").forEach(t => t.title = b(t.dataset.tTitle)), e.querySelectorAll("[data-t-label]").forEach(t => t.setAttribute("aria-label", b(t.dataset.tLabel))); }
const rc = Math.cos(Math.PI / 6);
const ic = .5;
const St = "var(--k-line-1b3fae)";
function gn(e, t) { return (s, a, n = 0) => [e + (s - a) * rc, t + (s + a) * ic - n]; }
const vr = ([e, t]) => `${e.toFixed(2)},${t.toFixed(2)}`;
const Ce = (e, t = "") => `<polygon points="${e.map(vr).join(" ")}" ${t}/>`;
const We = (e, t = "") => `<polyline points="${e.map(vr).join(" ")}" fill="none" ${t}/>`;
function wn(e, t, s, a, n, o, r) { return { top: (i, l) => e(t + i, s + l, a + r), left: (i, l) => e(t + i, s + o, a + l), right: (i, l) => e(t + n, s + o - i, a + l) }; }
const Q = (e, t, s, a, n, o = "") => Ce([e(t, s), e(t + a, s), e(t + a, s + n), e(t, s + n)], o);
function lc(e, t, s, a, n = "") { const o = []; for (let r = 0; r < 28; r++) {
    const i = r / 28 * Math.PI * 2;
    o.push(e(t + a * Math.cos(i), s + a * Math.sin(i)));
} return Ce(o, n); }
function qs(e, t, s, a, n, o, r, i = {}) { const { top: l = "var(--k-fill-f4f7fe)", left: c = "var(--k-fill-e5edfc)", right: h = "var(--k-fill-d0def8)", stroke: d = St, sw: y = 1.7 } = i, w = `stroke="${d}" stroke-width="${y}" stroke-linejoin="round"`; return [Ce([e(t, s, a + r), e(t + n, s, a + r), e(t + n, s + o, a + r), e(t, s + o, a + r)], `fill="${l}" ${w}`), Ce([e(t, s + o, a), e(t + n, s + o, a), e(t + n, s + o, a + r), e(t, s + o, a + r)], `fill="${c}" ${w}`), Ce([e(t + n, s + o, a), e(t + n, s, a), e(t + n, s, a + r), e(t + n, s + o, a + r)], `fill="${h}" ${w}`)].join(""); }
function cc(e, t, s, a, n, o, r) { let i = ""; for (let l = o; l < a; l += o)
    i += We([e(t + l, s), e(t + l, s + n)], r); for (let l = o; l < n; l += o)
    i += We([e(t, s + l), e(t + a, s + l)], r); return i; }
const ne = `stroke="${St}"`;
const qt = `${ne} stroke-width="1.3" stroke-linejoin="round"`;
const Tr = { top: "url(#face-top)", left: "url(#face-left)", right: "url(#face-right)" };
const Sn = (e, t, s, a, n, o) => Ce([e(t + a, s), e(t + a + o, s), e(t + a + o, s + n), e(t + a, s + n)], 'class="iso-shadow"');
function dc(e, t) { const s = gn(e, t), a = 70, n = 70, o = 33, r = wn(s, 0, 0, 0, a, n, o); let i = Sn(s, 0, 0, a, n, 34); i += qs(s, 0, 0, 0, a, n, o, { ...Tr, sw: 2.2 }); const l = [[9, 7], [19.5, 5], [28, 7], [39, 5]]; for (const [w, k] of l)
    i += Q(r.top, w, 30.5, k, 5, `fill="var(--k-fill-a9c0ee)" ${ne} stroke-width="1.5"`); i += Q(r.top, 30, 32, 3, 2, `fill="${St}" stroke="none"`); const c = r.left; i += lc(c, 9.5, 17, 5, `fill="none" ${ne} stroke-width="2.6"`), i += Q(c, 17, 13, 3.6, 8, `fill="${St}" stroke="none"`), i += Q(c, 15.5, 20, 6.6, 2, `fill="${St}" stroke="none"`), i += Q(c, 15.5, 11.5, 6.6, 2, `fill="${St}" stroke="none"`), i += Q(c, 30, 8, 13, 11, `fill="var(--k-fill-f4f7fe)" ${ne} stroke-width="2"`); const h = r.right; i += Q(h, 9, 9, 52, 15, `fill="var(--k-fill-e8effd)" ${ne} stroke-width="2"`), i += Q(h, 13, 12, 44, 9, `fill="var(--k-fill-c4d5f6)" ${qt}`); for (let w = 0; w < 3; w++)
    i += We([h(16, 14 + w * 2.6), h(54, 14 + w * 2.6)], 'stroke="var(--k-line-8ea9e2)" stroke-width="0.9"'); const [d, y] = r.top(16, 8); return i += `<ellipse cx="${d}" cy="${y}" rx="5.2" ry="2.8" fill="var(--k-fill-c9d8f6)" ${ne} stroke-width="1.5"/>`, i += `<path d="M${d - 3.2},${y} L${d - 1.4},${y - 40} L${d + 1.4},${y - 40} L${d + 3.2},${y} Z" fill="var(--k-fill-c9d8f6)" ${ne} stroke-width="1.6" stroke-linejoin="round"/>`, i += `<circle cx="${d}" cy="${y - 43.5}" r="4" fill="var(--k-fill-f4f7fe)" ${ne} stroke-width="1.8"/>`, `<g class="device router">${i}</g>`; }
function Vs(e, t) { const s = gn(e, t), a = 40.5, n = 40.5, o = 13.6, r = 2.9; let i = Sn(s, 0, 0, a, n, 30); i += qs(s, 1.5, 1.5, 0, a - 3, n - 3, o * 3 + r * 2, { top: "var(--k-fill-2f55c2)", left: "var(--k-fill-2f55c2)", right: "var(--k-fill-24479f)" }); for (let l = 0; l < 3; l++) {
    const c = l * (o + r), h = wn(s, 0, 0, c, a, n, o);
    i += qs(s, 0, 0, c, a, n, o, { ...Tr, sw: 1.9 }), l === 0 ? (i += Q(h.left, 4, 3.8, 7, 5.6, `fill="var(--k-fill-5ed6ea)" ${qt}`), i += Q(h.left, 13, 3.8, 9, 5.6, `fill="var(--k-fill-d7e3fa)" ${qt}`), i += Q(h.left, 24, 3.8, 6, 5.6, `fill="var(--k-fill-5ed6ea)" ${qt}`)) : (i += Q(h.left, 4, 3.8, 27, 5.6, `fill="var(--k-fill-5ed6ea)" ${qt}`), i += Q(h.left, 4, 3.8, 9, 5.6, 'fill="var(--k-fill-a6eef6)" stroke="none"')), i += Q(h.right, 4, 3.8, 32, 5.6, `fill="var(--k-fill-9fbcf0)" ${qt}`), l === 2 && (i += Q(h.top, 8.5, 8.5, 23.5, 23.5, `fill="var(--k-fill-dfe8fb)" ${ne} stroke-width="1.6"`), i += cc(h.top, 8.5, 8.5, 23.5, 23.5, 2.6, 'stroke="var(--k-line-7d9be0)" stroke-width="0.6"'));
} return `<g class="device dns">${i}</g>`; }
function uo(e, t) { const s = gn(e, t), a = 56.6, n = 56.6, o = 70, r = wn(s, 0, 0, 0, a, n, o); let i = Sn(s, 0, 0, a, n, 40); i += qs(s, 0, 0, 0, a, n, o, { top: "url(#face-top)", left: "var(--k-fill-f4f8ff)", right: "url(#face-right)", sw: 2.3 }), i += Q(r.top, 10, 10, 37, 37, `fill="var(--k-fill-c9d8f4)" ${ne} stroke-width="1.2"`); for (let d = 2.2; d < 37; d += 2.2)
    i += We([r.top(10 + d, 10), r.top(10 + d, 47)], 'stroke="var(--k-line-9db5e6)" stroke-width="0.7"'); const l = r.left; for (let d = 0; d < 3; d++) {
    const y = 6 + d * 20.5;
    i += Q(l, 4.5, y, 47.5, 17, `fill="var(--k-fill-f5f8ff)" ${ne} stroke-width="2"`), i += Q(l, 7.5, y + 3, 41.5, 11, `fill="var(--k-fill-e3ebfc)" ${qt}`);
    const w = [[10, 5], [16, 3], [21, 3], [36, 3.4]];
    for (const [k, g] of w)
        i += Q(l, k, y + 5, g, 7, 'fill="var(--k-fill-3d63c9)" stroke="none"');
    i += Q(l, 26, y + 6, 7, 5, 'fill="var(--k-fill-a7bff0)" stroke="none"');
} const c = r.right, h = `fill="none" ${ne} stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"`; return i += Q(c, 8, 34, 40, 27, `fill="var(--k-fill-c7d8f7)" ${h}`), i += We([c(8, 52), c(30, 52), c(30, 46), c(48, 46)], h), i += We([c(14, 40), c(26, 40), c(26, 34)], h), i += We([c(36, 61), c(36, 54), c(44, 54)], h), i += Q(c, 8, 9, 16, 15, `fill="var(--k-fill-c7d8f7)" ${h}`), i += Q(c, 30, 9, 16, 15, `fill="var(--k-fill-c7d8f7)" ${h}`), i += We([c(30, 19), c(36, 19), c(36, 24)], h), i += `<circle cx="${c(47, 1)[0]}" cy="${c(47, 1)[1]}" r="2.6" fill="${St}"/>`, `<g class="device web">${i}</g>`; }
function pc(e, t) { const s = gn(e, t), a = 56, n = 86, o = 5, r = wn(s, 0, 0, 0, a, n, o); let i = Sn(s, -4, 0, a + 4, n, 30); i += Ce([s(-4, n), s(a, n), s(a + 10, n + 8), s(-4, n + 8)], 'class="iso-shadow"'); const l = 64, c = 3, h = 3, d = 82, y = v => (I, q) => s(v - c * q / l, h + d - I, o + q), w = y(-7), k = y(0), g = (v, I, q, re, C) => [v(I, q), v(I + re, q), v(I + re, q + C), v(I, q + C)]; i += Ce(g(w, 0, 0, d, l), `fill="var(--k-fill-e2ebfc)" ${ne} stroke-width="2" stroke-linejoin="round"`), i += Ce([w(0, 0), k(0, 0), k(0, l), w(0, l)], `fill="var(--k-fill-cddcf8)" ${ne} stroke-width="1.6" stroke-linejoin="round"`), i += Ce([w(0, l), k(0, l), k(d, l), w(d, l)], `fill="var(--k-fill-cddcf8)" ${ne} stroke-width="1.6" stroke-linejoin="round"`), i += Ce(g(k, 0, 0, d, l), `fill="var(--k-fill-f4f7fe)" ${ne} stroke-width="2" stroke-linejoin="round"`), i += Ce(g(k, 4.5, 5, d - 9, l - 9.5), `fill="var(--k-fill-dce6fb)" ${ne} stroke-width="1.5" stroke-linejoin="round"`), i += Ce(g(k, 4.5, l - 14, d - 9, 9.5), `fill="var(--k-fill-f2f6fe)" ${ne} stroke-width="1.2" stroke-linejoin="round"`), i += We([k(9, l - 9.3), k(24, l - 9.3)], 'stroke="var(--k-line-9db5e8)" stroke-width="2.2" stroke-linecap="round"'), i += '<g class="screen-content">', i += Ce(g(k, 10, 13, 22, 24), 'fill="var(--k-fill-a9c0ec)" stroke="none"'); for (let v = 0; v < 4; v++)
    i += We([k(38, 33 - v * 6), k(68, 33 - v * 6)], 'stroke="var(--k-line-a9c0ec)" stroke-width="3.2" stroke-linecap="round" pathLength="1"'); i += "</g>", i += qs(s, 0, 0, 0, a, n, o, { top: "var(--k-fill-f5f8ff)", left: "var(--k-fill-dfe8fc)", right: "var(--k-fill-cddcf8)", sw: 2.1 }); const T = r.top; i += Q(T, 6, 9, 27, 68, `fill="var(--k-fill-dce7fb)" ${ne} stroke-width="1.6"`); for (let v = 6 + 5.4; v < 33; v += 5.4)
    i += We([T(v, 9), T(v, 77)], `stroke="${St}" stroke-width="0.9"`); for (let v = 9 + 4.85; v < 77; v += 4.85)
    i += We([T(6, v), T(33, v)], `stroke="${St}" stroke-width="0.9"`); return i += Q(T, 38, 28, 13, 30, `fill="var(--k-fill-c3d4f5)" ${qt}`), `<g class="device laptop">${i}</g>`; }
function hc(e, t) {
    const s = [[-60, 10, 21], [-32, -16, 20], [-6, -36, 17], [22, -36, 26], [46, -16, 20], [58, 3, 22], [40, 22, 24], [-24, 24, 24], [8, 2, 32], [-20, 6, 26]], a = (i, l = 0, c = 0) => s.map(([h, d, y]) => `<circle cx="${e + h + l}" cy="${t + d + c}" r="${y}" ${i}/>`).join(""), n = e + 20, o = t, r = 19.5;
    return `<g class="device cloud">
    <clipPath id="cloud-clip">${a("")}</clipPath>
    <ellipse cx="${e + 12}" cy="${t + 44}" rx="80" ry="10" class="iso-shadow round"/>
    ${a(`fill="var(--k-fill-fdfdff)" ${ne} stroke-width="4.6"`)}
    <g clip-path="url(#cloud-clip)">
      ${a('fill="var(--k-fill-e3eaf8)"')}
      ${a('fill="var(--k-fill-fdfdff)"', 3, -4)}
    </g>
    <g fill="none" ${ne} stroke-width="2.4" stroke-linecap="round">
      <circle cx="${n}" cy="${o}" r="${r}" fill="var(--k-fill-fdfdff)"/>
      <ellipse cx="${n}" cy="${o}" rx="8.5" ry="${r}"/>
      <line x1="${n}" y1="${o - r}" x2="${n}" y2="${o + r}"/>
      <path d="M${n - r},${o} H${n + r}"/>
      <path d="M${n - 16},${o - 10} Q${n},${o - 5} ${n + 16},${o - 10} M${n - 16},${o + 10} Q${n},${o + 15} ${n + 16},${o + 10}"/>
    </g>
  </g>`;
}
const uc = [45, 66, 810, 490];
const fo = [450, 311];
const mo = 'x="-500" y="-500" width="1900" height="1500"';
const yt = { idle: "var(--k-line-bccae6)", navy: "#0b3aa8", blue: "#1f6fe8", green: "#12a56b", amber: "#f2ac0a", violet: "#7656e0", teal: "#0e95a3", slate: "#5d6f95" };
function Xs(e, t, [s, a], [n, o], r = 5.5) { const i = Math.hypot(n - s, o - a), l = -(o - a) / i * r, c = (n - s) / i * r; return { [`${e}>${t}`]: [s + l, a + c, n + l, o + c], [`${t}>${e}`]: [n - l, o - c, s - l, a - c] }; }
const As = { "client>router": [262, 430, 371, 383], "router>client": [376, 355, 268, 403], "router>internet": [508.4, 357.1, 668.4, 434.8], "internet>router": [663.6, 444.6, 503.6, 366.9], "internet>dns": [690, 418, 690, 231], "dns>internet": [712, 229, 712, 404], "internet>web": [776, 418, 776, 254], "web>internet": [797, 264, 797, 438], ...Xs("internet", "root", [799, 432], [928, 316]), ...Xs("internet", "tld", [812, 457], [968, 440]), ...Xs("internet", "auth", [796, 492], [925, 580]), ...Xs("internet", "mx", [812, 455], [956, 395]) };
const fc = { "client>dns": ["client>router", "router>internet", "internet>dns"], "dns>client": ["dns>internet", "internet>router", "router>client"], "client>web": ["client>router", "router>internet", "internet>web"], "web>client": ["web>internet", "internet>router", "router>client"], "dns>root": ["dns>internet", "internet>root"], "root>dns": ["root>internet", "internet>dns"], "dns>tld": ["dns>internet", "internet>tld"], "tld>dns": ["tld>internet", "internet>dns"], "dns>auth": ["dns>internet", "internet>auth"], "auth>dns": ["auth>internet", "internet>dns"], "client>router": ["client>router"], "router>client": ["router>client"], "client>internet": ["client>router", "router>internet"], "internet>client": ["internet>router", "router>client"], "router>web": ["router>internet", "internet>web"], "web>router": ["web>internet", "internet>router"], "web>dns": ["web>internet", "internet>dns"], "dns>web": ["dns>internet", "internet>web"], "web>mx": ["web>internet", "internet>mx"], "mx>web": ["mx>internet", "internet>web"] };
const Ge = { internet: ["Internet", ""], client: ["Client", "192.168.1.10"], router: ["Router", "192.168.1.1"], dns: ["DNS Resolver", "8.8.8.8"], web: ["Web Server", "203.0.113.10"], root: ["Root Server", "198.41.0.4"], tld: [".com TLD Server", "192.5.6.30"], auth: ["Authoritative Server", "198.51.100.53"], mx: ["Mail Server", "198.51.100.25"] };
const yo = [728, 460];
const yc = [701, 185];
const gc = [812, 203];
const wc = [960, 300];
const Sc = [1005, 430];
const bc = [960, 575];
const vc = [1010, 380];
const Fn = { client: [214, 446], dns: [701, 180], router: [440, 360], internet: [732, 458], web: [812, 206], root: [960, 296], tld: [1005, 426], auth: [960, 571], mx: [1010, 378] };
const Tc = { client: { x: 205, y: 372, side: "top" }, router: { x: 440, y: 290, side: "top" }, web: { x: 758, y: 200, side: "left" }, dns: { x: 662, y: 212, side: "left" }, internet: { x: 732, y: 396, side: "top" }, mx: { x: 955, y: 345, side: "left" } };
const go = { client: ["client"], local: ["client", "router"], lookup: ["client", "router", "internet", "dns"], root: ["client", "router", "internet", "dns", "root"], tld: ["client", "router", "internet", "dns", "root", "tld"], path: ["client", "router", "internet", "web"], mailhost: ["client", "router", "internet", "dns", "web"], servers: ["internet", "dns", "web", "mx"], full: ["client", "router", "dns", "internet", "web", "root", "tld", "auth", "mx"] };
const ut = (e, t, s, a, n = "start", o = "left-bottom") => `<g class="node-label" data-origin="${o}"><text class="node-name" x="${e}" y="${t}" text-anchor="${n}">${b(s)}</text>` + (a ? `<text class="node-ip" x="${e}" y="${t + 18}" text-anchor="${n}">${a}</text>` : "") + "</g>";
function Ec() {
    const e = t => `<marker id="head-${t}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
       <path d="M0,0.6 L10,5 L0,9.4 Z" fill="${yt[t]}"/></marker>`;
    return `<defs>
    ${Object.keys(yt).map(e).join("")}
    <pattern id="iso-grid" width="62.354" height="36" patternUnits="userSpaceOnUse" x="9" y="4">
      <path d="M0,0 L62.354,36 M62.354,0 L0,36" stroke="var(--k-line-e4eaf5)" stroke-width="1"/>
    </pattern>
    <!-- the grid fades into the panel towards the edges -->
    <radialGradient id="grid-vignette" gradientUnits="userSpaceOnUse" cx="${fo[0]}" cy="${fo[1]}" r="560">
      <stop offset="0" stop-color="var(--k-fill-fefeff)" stop-opacity="0"/>
      <stop offset="0.6" stop-color="var(--k-fill-fefeff)" stop-opacity="0.4"/>
      <stop offset="1" stop-color="var(--k-fill-fefeff)" stop-opacity="1"/>
    </radialGradient>
    <!-- soft ground shadows, darkest against the device -->
    <linearGradient id="shadow-fade" x1="0" y1="0.25" x2="1" y2="0.75">
      <stop offset="0" stop-color="var(--k-shadow-8d9ab3)" stop-opacity="0.3"/>
      <stop offset="1" stop-color="var(--k-shadow-8d9ab3)" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="shadow-round">
      <stop offset="0" stop-color="var(--k-shadow-8d9ab3)" stop-opacity="0.26"/>
      <stop offset="1" stop-color="var(--k-shadow-8d9ab3)" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="face-top" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="var(--k-fill-f8fbff)"/><stop offset="1" stop-color="var(--k-fill-e6eefc)"/>
    </linearGradient>
    <linearGradient id="face-left" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="var(--k-fill-eff5ff)"/><stop offset="1" stop-color="var(--k-fill-dae5fb)"/>
    </linearGradient>
    <linearGradient id="face-right" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="var(--k-fill-e0eafc)"/><stop offset="1" stop-color="var(--k-fill-c7d7f6)"/>
    </linearGradient>
  </defs>`;
}
const kc = `
  <g class="url-holder" transform="translate(60 334)"><g class="url-bar">
    <path d="M128 26 L140 58" class="url-leader"/>
    <rect class="url-box" width="168" height="26" rx="3"/>
    <g class="url-globe" transform="translate(9 6)">
      <circle cx="7" cy="7" r="6"/><ellipse cx="7" cy="7" rx="2.6" ry="6"/><path d="M1.4 5h11.2M1.4 9h11.2"/>
    </g>
    <g class="url-lock" transform="translate(10 5)">
      <path d="M3 7 V4.6 a3.5 3.5 0 0 1 7 0 V7"/><rect x="1" y="7" width="11" height="8" rx="1.6"/>
    </g>
    <text class="url-text" x="29" y="17.5"></text>
    <rect class="url-caret" x="29" y="6.5" width="1.6" height="13"/>
    <path class="url-check" d="M0 13.5 l3.5 3.5 l6.5 -7" pathLength="1"/>
  </g></g>`;
const ft = (e, t) => `<g class="node" data-node="${e}">${t}</g>`;
function Ac() {
    const e = Object.entries(As).map(([t, s]) => { const [a, n, o, r] = s.map(i => i.toFixed(1)); return `<path class="lane" data-lane="${t}" d="M${a},${n} L${o},${r}" marker-end="url(#head-idle)"/>`; }).join("");
    return `
  <svg class="network is-booting" viewBox="${uc.join(" ")}" preserveAspectRatio="xMidYMid meet" data-t-label="Network diagram" aria-label="${b("Network diagram")}">
    ${Ec()}
    <rect ${mo} fill="url(#iso-grid)"/>
    <rect ${mo} fill="url(#grid-vignette)"/>
    <g class="lanes">${e}</g>
    <g class="pulse-layer"></g>
    ${ft("internet", hc(...yo) + ut(yo[0] - 2, 524, ...Ge.internet, "start", "center-top"))}
    ${ft("client", pc(240, 446) + ut(73, 494, ...Ge.client, "start", "right-top") + kc)}
    ${ft("router", dc(440, 339) + ut(407, 426, ...Ge.router, "start", "left-top"))}
    ${ft("dns", Vs(...yc) + ut(654, 160, ...Ge.dns, "end", "right-bottom"))}
    ${ft("web", uo(...gc) + ut(773, 106, ...Ge.web))}
    ${ft("root", Vs(...wc) + ut(925, 228, ...Ge.root))}
    ${ft("tld", Vs(...Sc) + ut(970, 360, ...Ge.tld))}
    ${ft("auth", Vs(...bc) + ut(925, 505, ...Ge.auth))}
    ${ft("mx", uo(...vc) + ut(968, 286, ...Ge.mx))}
    <g class="packet-layer"></g>
    <g class="note-layer"></g>
  </svg>`;
}
const Mt = { draw: 620, quick: 320, stagger: 160, note: 700 };
let hn = 1;
let ps = !1;
const Ss = new Set;
function Qs(e) { e.playbackRate = hn, ps && e.playState === "running" && e.pause(), !ps && e.playState === "paused" && e.play(); }
const Vt = { get speed() { return hn; }, get paused() { return ps; }, setSpeed(e) { hn = e, Ss.forEach(Qs); }, pause() { ps = !0, Ss.forEach(Qs); }, resume() { ps = !1, Ss.forEach(Qs); }, track(e) { Ss.add(e), Qs(e); const t = () => Ss.delete(e); return e.addEventListener("finish", t), e.addEventListener("cancel", t), e; } };
function xe(e, t, s = () => { }) { return new Promise(a => { let n = null, o = 0; const r = i => { if (t.cancelled)
    return a(); n !== null && !ps && (o += (i - n) * hn), n = i; const l = typeof e == "function" ? e() : e, c = l > 0 ? Math.max(0, Math.min(1, o / l)) : 1; s(c), c < 1 ? requestAnimationFrame(r) : a(); }; requestAnimationFrame(r); }); }
const se = (e, t) => xe(e, t);
const Bd = "http://www.w3.org/2000/svg";
const No = .21;
const Gd = 140;
const Yd = 55;
const jn = 1100;
const en = 14;
const Wd = 470;
const qo = ["client"];
const Mo = [10, 20, 30];
const jd = 1500;
const Vd = 700;
const Xd = 1.8;
const Qd = [140, 58];
const Do = [60, 334];
const zd = /[\u1100-\u115f\u2e80-\u303e\u3041-\u33ff\u3400-\u4dbf\u4e00-\u9fff\ua960-\ua97f\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]/;
const Vn = e => [...e].reduce((t, s) => t + (zd.test(s) ? 2 : Zd.test(s) ? 0 : 1), 0);
const Zd = /[\u200e\u200f\u2066-\u2069]/;
const Jd = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;
const Xn = (e, t, s = 0) => Math.max(t, e.getComputedTextLength() + s);
const ep = e => e < .5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2;
const tn = e => 1 + 2.2 * (e - 1) ** 3 + 1.2 * (e - 1) ** 2;
const Ho = e => 1 - (1 - e) ** 3;
const vs = e => e * e * e;
function he(e, t, s) { const a = document.createElementNS(Bd, e); for (const [n, o] of Object.entries(t))
    a.setAttribute(n, o); return s?.appendChild(a), a; }
const sn = ([e, t, s, a], n) => ({ x: e + (s - e) * n, y: t + (a - t) * n });
const _o = ([e, t, s, a]) => Math.hypot(s - e, a - t);
function tp(e) { const t = Object.fromEntries([...e.querySelectorAll(".lane")].map(p => [p.dataset.lane, p])), s = Object.fromEntries([...e.querySelectorAll(".node")].map(p => [p.dataset.node, p])), a = e.querySelector(".packet-layer"), n = e.querySelector(".pulse-layer"), o = e.querySelector(".note-layer"), r = e.querySelector(".url-bar"), i = r.querySelector(".url-box"), l = r.querySelector(".url-text"), c = r.querySelector(".url-caret"), h = r.querySelector(".url-check"), d = [...e.querySelectorAll(".screen-content > *")], y = new Set, w = new Set; let k = Object.keys(s), g = !0, T = !1, v = "full", I = e.getAttribute("viewBox").split(" ").map(Number); const q = [...e.querySelectorAll(".node-label")], re = e.querySelector(".url-holder"); let C = 1, Z = 1; function R(p) { if (p.removeAttribute("transform"), C === 1)
    return; const m = p.getBBox(), [S, $] = p.dataset.origin.split("-"), L = S === "left" ? m.x : S === "right" ? m.x + m.width : m.x + m.width / 2, E = $ === "top" ? m.y : m.y + m.height; p.setAttribute("transform", `translate(${L.toFixed(1)} ${E.toFixed(1)}) scale(${C.toFixed(3)}) translate(${(-L).toFixed(1)} ${(-E).toFixed(1)})`); } function x() { const p = e.getBoundingClientRect().width, m = p ? Math.min(Xd, Math.max(1, Vd / p)) : 1; if (Math.abs(m - C) < .01)
    return; C = m, Z = 1 + (m - 1) * .6, e.classList.toggle("is-scaled", m > 1), q.forEach(R); const [S, $] = Qd; re.setAttribute("transform", `translate(${Do[0] + S} ${Do[1] + $}) scale(${Z.toFixed(3)}) translate(${-S} ${-$})`); } function H(p) { const m = p.getBBox(), S = p.transform?.baseVal.consolidate()?.matrix; return S ? { x: S.a * m.x + S.e, y: S.d * m.y + S.f, width: S.a * m.width, height: S.d * m.height } : m; } function we(p, m) { if (m)
    return s[p].getBBox(); const S = [...s[p].children].filter(E => !E.classList.contains("url-holder")).map(H), $ = Math.min(...S.map(E => E.x)), L = Math.min(...S.map(E => E.y)); return { x: $, y: L, width: Math.max(...S.map(E => E.x + E.width)) - $, height: Math.max(...S.map(E => E.y + E.height)) - L }; } function ce(p) { v = p, r.classList.toggle("is-away", !qo.includes(p)); } function P(p) { const S = go[p].filter(F => k.includes(F)).map(F => we(F, qo.includes(p))), $ = Math.min(...S.map(F => F.x)) - en, L = Math.min(...S.map(F => F.y)) - en, E = Math.max(...S.map(F => F.x + F.width)) + en - $, M = Math.max(...S.map(F => F.y + F.height)) + en - L, { width: X, height: U } = e.getBoundingClientRect(), Y = Math.min(X / E, U / M, X / Wd); return [$ + E / 2 - X / Y / 2, L + M / 2 - U / Y / 2, X / Y, U / Y]; } function A(p) { I = p, e.setAttribute("viewBox", p.map(m => m.toFixed(2)).join(" ")); } let _ = { cancelled: !1 }; async function J(p, m, S) { _.cancelled = !0; const $ = _ = { cancelled: !1 }, L = I; await xe(m, { get cancelled() { return S.cancelled || $.cancelled; } }, E => { const M = ep(E); A(L.map((X, U) => X + (p[U] - X) * M)); }); } function Re(p, m) { return ce(p), J(P(p), jn, m); } function V() { _.cancelled = !0, x(), A(P(v)); } new ResizeObserver(V).observe(e); function ee(p, m) { const S = s[p]; m ? y.add(p) : y.delete(p), S.style.opacity = m ? 1 : 0, S.removeAttribute("transform"); } async function Ke(p, m, { delay: S = 0, ring: $ = !0 } = {}) { const L = s[p]; y.add(p), L.style.opacity = 0, S && await se(S, m), await xe(650, m, E => { L.setAttribute("transform", `translate(0 ${(-46 * (1 - tn(E))).toFixed(2)})`), L.style.opacity = Math.min(1, E * 2.4); }), !m.cancelled && (L.removeAttribute("transform"), $ && An(p, "navy", m)); } async function Te(p, m, S = 0) { const $ = s[p]; y.delete(p), $.style.opacity = 1, S && await se(S, m), await xe(380, m, L => { $.setAttribute("transform", `translate(0 ${(-30 * vs(L)).toFixed(2)})`), $.style.opacity = 1 - L; }), !m.cancelled && ($.removeAttribute("transform"), $.style.opacity = 0); } function et(p, m) { const S = s[p]; xe(340, m, $ => { $ < 1 ? S.setAttribute("transform", `translate(0 ${(-5 * Math.sin(Math.PI * $)).toFixed(2)})`) : S.removeAttribute("transform"); }); } function Ms(p, m) { const [S, $] = As[p], L = sn(As[p], m); t[p].setAttribute("d", `M${S},${$} L${L.x.toFixed(1)},${L.y.toFixed(1)}`), t[p].style.visibility = m > .01 ? "" : "hidden"; } async function Ra(p, m, S, $ = 0) { Ms(p, m ? 0 : 1), $ && await se($, S), await xe(m ? 520 : 300, S, L => Ms(p, m ? Ho(L) : 1 - vs(L))); } function ms(p, m = 0) { for (const S of Object.keys(t)) {
    const [$, L] = S.split(">"), E = y.has($) && y.has(L), M = E !== w.has(S);
    E ? w.add(S) : w.delete(S), p ? M && Ra(S, E, p, m) : Ms(S, E ? 1 : 0);
} } function Ds(p) { g = p, d.forEach(m => { m.style.opacity = p ? 1 : 0, m.style.strokeDasharray = m.tagName === "polyline" ? 1 : "", m.style.strokeDashoffset = m.tagName === "polyline" ? p ? 0 : 1 : ""; }); } async function En(p, m, S = 0) { Ds(!p), g = p, S && await se(S, m); const $ = p ? d : [...d].reverse(); for (const L of $) {
    if (m.cancelled)
        return;
    const E = L.tagName === "polyline";
    L.style.opacity = 1, await xe(p ? 240 : 110, m, M => { const X = p ? Ho(M) : 1 - M; E ? L.style.strokeDashoffset = 1 - X : L.style.opacity = X; }), p || (L.style.opacity = 0);
} } async function Xr(p, m, S) { const $ = Re(m, S); await se(jn * .45, S); for (const [L, E] of p.entries()) {
    if (S.cancelled)
        return;
    const M = Ke(E, S);
    L === p.length - 1 ? await M : await se(200, S);
} S.cancelled || (ms(S), await $, await se(300, S)); } async function Qr({ nodes: p, frame: m }, S) { const $ = Object.keys(s).filter(L => y.has(L) && !p.includes(L)); $.forEach(L => y.delete(L)), ms(S), En(!1, S), $.forEach((L, E) => Te(L, S, 120 + E * 70)), await se(250, S), await Re(m, S), await se(250, S); } async function zr({ at: p, text: m, tone: S = "navy" }, $) { const { x: L, y: E, side: M } = Tc[p] ?? { x: Fn[p][0], y: Fn[p][1], side: "top" }, X = b(m), U = he("g", { transform: `translate(${L} ${E}) scale(${Z.toFixed(3)})` }, o), Y = he("g", { class: `note ${S}` }, U), F = he("text", { class: "note-text", "dominant-baseline": "central" }, Y); F.textContent = X; const te = Xn(F, Vn(X) * 7.4, 3) + 30, [tt, pe] = M === "left" ? [-te - 9, -13] : [-te / 2, -38], Ft = M === "left" ? `M${tt},${pe} h${te} v8 l8,5 l-8,5 v8 h${-te} z` : `M${tt},${pe} h${te} v26 h${-te / 2 + 7} l-7,8 l-7,-8 h${-te / 2 + 7} z`; F.setAttribute("x", tt + 23), F.setAttribute("y", pe + 13), Y.insertBefore(he("circle", { class: "note-dot", cx: tt + 13, cy: pe + 13, r: 3.5 }), F), Y.insertBefore(he("path", { class: "note-box", d: Ft }), Y.firstChild), et(p, $), await xe(320, $, Se => Y.setAttribute("transform", `scale(${tn(Se).toFixed(3)})`)), await se(jd, $), await xe(200, $, Se => { Y.setAttribute("transform", `scale(${(1 - vs(Se) * .3).toFixed(3)})`), Y.style.opacity = 1 - Se; }), U.remove(); } function kn(p, m) { const S = t[p]; S.classList.toggle("is-active", !!m), S.style.stroke = m ? yt[m] : "", S.setAttribute("marker-end", `url(#head-${m || "idle"})`); } const Qt = {}; function Zr(p, m) { Qt[p] = (Qt[p] ?? 0) + 1, kn(p, m); } function Ia(p) { Qt[p] = Math.max(0, (Qt[p] ?? 0) - 1), Qt[p] || kn(p); } async function An(p, m, S) { const [$, L] = Fn[p], E = he("circle", { cx: $, cy: L, fill: "none", stroke: yt[m], "stroke-width": 2 }, n); await xe(700, S, M => { E.setAttribute("r", 14 + M * 46), E.setAttribute("opacity", .6 * (1 - M)); }), E.remove(); } function Jr(p, m, S = [], $ = !1) { const L = b(m), E = S.map(G => b(G)), M = Mo.map((G, Ee) => he("circle", { r: 3.6 - Ee, fill: yt[p], opacity: .45 - Ee * .12 }, a)), X = he("g", { class: "packet" }, a); he("circle", { r: 13, fill: yt[p], opacity: .18 }, X), he("circle", { r: 6, fill: yt[p], stroke: "var(--panel)", "stroke-width": 2 }, X); const U = 15, Y = $ ? 14 : 0, F = E.length ? E.length * U + 9 : 0, te = he("g", { class: `packet-tag ${p}`, transform: `translate(0 -16) scale(${Z.toFixed(3)})` }, X), tt = E.map((G, Ee) => { const st = he("text", { y: -F + 6 + Ee * U, "dominant-baseline": "hanging", class: "packet-field" }, te); return st.textContent = G, st; }), pe = he("text", { "text-anchor": "middle", "dominant-baseline": "central", x: Y / 2, y: -F - 10.5, class: "packet-label" }, te); pe.textContent = L; const Ft = Xn(pe, Vn(L) * 7.6), Se = Math.max(Ft + 16 + Y, ...tt.map((G, Ee) => Xn(G, Vn(E[Ee]) * 6.2) + 16)); if (tt.forEach((G, Ee) => { const st = Jd.test(E[Ee]); G.setAttribute("x", st ? Se / 2 - 8 : -Se / 2 + 8), st && G.setAttribute("text-anchor", "end"); }), te.insertBefore(he("rect", { x: -Se / 2, y: -F - 22, width: Se, height: 22, rx: 3, fill: yt[p] }), pe), F && te.insertBefore(he("rect", { x: -Se / 2, y: -F - 4, width: Se, height: F + 4, rx: 3, class: "packet-body", stroke: yt[p] }), te.firstChild), $) {
    const G = -Ft / 2 - 4;
    he("path", { class: "packet-lock", d: `M${G - 6},${-F - 10} v-2.4 a3,3 0 0 1 6,0 v2.4 M${G - 7.5},${-F - 10} h9 v6.5 h-9 z` }, te);
} return { g: X, trail: M }; } const Hs = (p, m, S = 1) => p.setAttribute("transform", `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) scale(${S.toFixed(3)})`); async function Oa({ from: p, to: m, color: S, label: $, payload: L, locked: E, lost: M, quick: X }, U) { const Y = fc[`${p}>${m}`], F = X ? No * 2.4 : No, te = M ? Y.findIndex(G => G.includes("internet")) : -1, tt = Y.filter((G, Ee) => te < 0 || Ee <= te); tt.forEach(G => Zr(G, S)); const pe = Jr(S, $, L, E), Ft = sn(As[Y[0]], 0); await xe(X ? 140 : 220, U, G => Hs(pe.g, Ft, tn(G))); let Se = Ft; for (const [G, Ee] of Y.entries()) {
    if (U.cancelled)
        return;
    const st = As[Ee], xn = G === te ? .55 : 1;
    if (await xe(_o(st) * xn / F, U, Ha => { Se = sn(st, Ha * xn), Hs(pe.g, Se), pe.trail.forEach((_a, ai) => { const Fa = sn(st, Math.max(0, Ha * xn - Mo[ai] / _o(st))); _a.setAttribute("cx", Fa.x), _a.setAttribute("cy", Fa.y); }); }), U.cancelled)
        return;
    if (G === te)
        return ti(pe, Se, tt, U);
    et(Ee.split(">")[1], U), G < Y.length - 1 && await se(X ? 40 : Gd, U);
} An(m, S, U), await xe(180, U, G => { Hs(pe.g, Se, 1 - vs(G)), pe.trail.forEach(Ee => Ee.setAttribute("opacity", .3 * (1 - G))); }), pe.g.remove(), pe.trail.forEach(G => G.remove()), Y.forEach(Ia), await se(150, U); } async function ei({ packets: p, spacing: m = 480 }, S) { const $ = []; for (const [L, E] of p.entries()) {
    if (S.cancelled)
        return;
    $.push(Oa(E, S)), L < p.length - 1 && await se(m, S);
} await Promise.all($); } async function ti(p, m, S, $) { const L = he("path", { class: "drop-cross", d: "M-6,-6 L6,6 M6,-6 L-6,6", transform: `translate(${m.x} ${m.y})` }, a); await xe(520, $, E => { Hs(p.g, { x: m.x, y: m.y + 26 * vs(E) }, 1 - .4 * E), p.g.style.opacity = 1 - E, p.trail.forEach(M => M.setAttribute("opacity", .3 * (1 - E))), L.setAttribute("transform", `translate(${m.x} ${m.y}) scale(${tn(Math.min(1, E * 2)).toFixed(3)})`); }), p.g.remove(), p.trail.forEach(E => E.remove()), S.forEach(Ia), await se(500, $), await xe(250, $, E => L.style.opacity = 1 - E), L.remove(); } let Na = {}; function qa(p) { Na = p; for (const [m, S] of Object.entries(s)) {
    const [$, L] = p[m] ?? Ge[m], E = [b($), L], M = [S.querySelector(".node-name"), S.querySelector(".node-ip")], X = S.querySelector(".node-label");
    M.forEach((U, Y) => { if (!U || U.textContent === E[Y])
        return; if (!(y.has(m) && S.style.opacity !== "0"))
        return U.textContent = E[Y], R(X); U.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: "forwards" }).onfinish = te => { U.textContent = E[Y], R(X), te.target.cancel(), U.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); }; });
} } function Ma(p, m) { r.classList.toggle("is-secure", !!m), l.textContent = p; const S = l.getComputedTextLength(); i.setAttribute("width", (S + 58).toFixed(1)), h.setAttribute("transform", `translate(${(S + 38).toFixed(1)} 0)`); } async function si(p, m, S) { Ma(p, m), l.textContent = "", c.setAttribute("x", 29), r.classList.add("is-visible", "is-typing"), await se(400, S); for (let $ = 1; $ <= p.length; $++) {
    if (S.cancelled)
        return;
    l.textContent = p.slice(0, $), c.setAttribute("x", 30 + l.getComputedTextLength()), await se(Yd, S);
} S.cancelled || (r.classList.remove("is-typing"), et("client", S), await se(500, S)); } async function ni(p) { await se(200, p), await En(!0, p), !p.cancelled && (r.classList.add("is-loaded"), An("client", "green", p), await se(500, p)); } function Da() { r.classList.remove("is-visible", "is-typing", "is-loaded"), l.textContent = ""; } return Object.keys(t).forEach(p => Ms(p, 0)), { run(p, m) { return p.type === "packet" ? Oa(p, m) : p.type === "stream" ? ei(p, m) : p.type === "type-url" ? si(p.text, p.secure, m) : p.type === "focus" ? Qr(p, m) : p.type === "show" ? Xr(p.nodes, p.frame, m) : p.type === "camera" ? Re(p.frame, m) : p.type === "render" ? ni(m) : p.type === "note" ? zr(p, m) : Promise.resolve(); }, retext() { qa(Na); }, overview(p, m = {}) { k = p, qa(m), Object.keys(s).forEach(S => ee(S, k.includes(S))), ms(), Da(), Ds(!0), ce("full"), V(); }, apply(p) { p.type === "focus" && (Object.keys(s).forEach(m => ee(m, p.nodes.includes(m))), ms(), Da(), Ds(!1), ce(p.frame), V()), p.type === "type-url" && (Ma(p.text, p.secure), r.classList.add("is-visible")), p.type === "show" && (p.nodes.forEach(m => ee(m, !0)), ms()), (p.type === "show" || p.type === "camera") && (ce(p.frame), V()), p.type === "render" && (Ds(!0), r.classList.add("is-loaded")); }, snapshot() { return { view: I, visible: new Set(y), lanes: new Set(w), page: g, fresh: !T }; }, morph(p, m) { T = !0, e.classList.remove("is-booting"); const S = go.full.filter(E => y.has(E) && !p.visible.has(E)), $ = [...p.visible].filter(E => !y.has(E)); if (!p.fresh) {
        const E = I;
        A(p.view), J(E, jn * .8, m);
    } $.forEach((E, M) => Te(E, m, M * 60)), S.forEach((E, M) => Ke(E, m, { delay: (p.fresh ? 150 : 250) + M * 110, ring: !1 })); const L = S.length ? 500 + S.length * 110 : 0; for (const E of Object.keys(t)) {
        const M = w.has(E);
        M !== p.lanes.has(E) && Ra(E, M, m, M ? L : 0);
    } g !== p.page && En(g, m, g ? L + 200 : 0); }, clear() { for (const p of [...a.children, ...o.children])
        p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).onfinish = () => p.remove(); n.replaceChildren(), Object.keys(t).forEach(p => { Qt[p] = 0, kn(p); }); } }; }
const sp = { network: { event: 450, step: 1100, quick: 120 }, sequence: { event: 260, step: 650, quick: 80 } };
function np(e) { return e.type === "packet" ? e.quick ? Mt.quick : Mt.draw : e.type === "stream" ? (e.packets.length - 1) * Mt.stagger + Mt.draw : e.type === "note" ? Mt.note : 0; }
function ap(e, t, s, { mode: a = "network" } = {}) { const n = [{ type: "focus", ...e.start, step: 0 }, ...e.steps.flatMap((R, x) => R.events.map(H => ({ ...H, step: x })))], o = e.steps.map((R, x) => n.findLastIndex(H => H.step === x)); let r = 0, i = -1, l = !1, c = { cancelled: !1 }, h = null, d = a; function y() { const R = r >= n.length && i === -1, x = r > 0 || i !== -1, H = i !== -1 ? i : r - 1, we = H >= 0 ? n[H].step : 0, ce = A => A.type === "packet" || A.type === "stream", P = H >= 0 && ce(n[H]) ? H : -1; return { playing: l, running: i !== -1, started: x, done: R, activeStep: we, event: H >= 0 ? n[H] : null, steps: e.steps.map((A, _) => _ === we && x && !R ? "active" : o[_] < r ? "done" : "todo"), packets: n.flatMap((A, _) => { if (!ce(A))
        return []; const J = _ === P ? "current" : _ < r ? "past" : "future"; return A.type === "stream" ? A.packets.map(() => J) : [J]; }), notes: n.flatMap((A, _) => A.type === "note" ? [_ < r || _ === i ? "past" : "future"] : []) }; } let w = !1, k = !1; function g() { w || (w = !0, queueMicrotask(() => { w = !1, k || s(y()); })); } function T() { const R = t.snapshot(); r === 0 ? t.overview(e.nodes, e.labels) : n.slice(0, r).forEach(x => t.apply(x)), t.morph(R, c); } function v(R) { const x = n[R + 1], H = sp[d]; return x.step !== n[R].step ? H.step : x.quick && n[R].quick ? H.quick : H.event; } async function I() { if (i !== -1)
    return; if (r >= n.length) {
    l = !1, g();
    return;
} const R = r, x = c; if (i = R, g(), d === "sequence" ? (t.apply(n[R]), await se(np(n[R]), x)) : await t.run(n[R], x), x !== c || (x.finish && (c = { cancelled: !1 }, t.clear(), t.apply(n[R])), i = -1, r = R + 1, r >= n.length && (l = !1), g(), !l))
    return; const H = h = { cancelled: !1 }; await se(() => v(R), H), h === H && (h = null), !H.cancelled && l && I(); } function q() { c.cancelled = !0, c = { cancelled: !1 }, h && (h.cancelled = !0), h = null, i = -1, t.clear(), Vt.resume(); } function re() { q(), l = !1, r = 0, T(), g(); } function C() { r >= n.length && i === -1 && re(), l = !0, Vt.resume(), g(), i === -1 && !h && I(); } function Z() { l = !1, Vt.pause(), g(); } return { seekPacket(index) {
        q(); l = false;
        const packets = n.filter(item => item.type === "packet");
        r = index < 0 ? 0 : n.indexOf(packets[index]) + 1;
        while (n[r]?.type === "note") r++;
        T(); g();
    }, reset: re, dispose() { q(), l = !1, k = !0; }, toggle: () => l ? Z() : C(), pause: Z, play: C, step() { l = !1, h && (h.cancelled = !0), h = null, Vt.resume(), g(), i === -1 && I(); }, setMode(R) { R !== d && (d = R, R === "sequence" && i !== -1 && (c.finish = !0, c.cancelled = !0)); }, jump(R) { q(), r = n.findIndex(x => x.step === R), T(), C(); } }; }

export { yt as palette, _i as smtp, Xi as imap, Ac as network, tp as renderer, ap as player, Vt as clock, b as translate, Cl as localize };
export function chinese(locale){os=locale;yn="zh"}
