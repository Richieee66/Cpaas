// Protocol Explorer, Dilum Sanjaya. index-CsSDR2OZ.js + zh-AH-lIMHP.js. Added seekPacket for the host.
let h = "192.168.1.10";
let x = e => `${e.toFixed(3)}s`;
let K = (...e) => e.reduce((t, s) => t + s.length + 2, 0);
let l = (e, t, s, n, o, a, r = {}) => ({ type: "packet", from: e, to: t, color: s, label: n, payload: o, row: a, ...r });
let To = "203.0.113.50";
let _l = "198.51.100.200";
let Gl = "Via: SIP/2.0/UDP 192.168.1.10:5060;rport;branch=z9hG4bK";
let bo = "Via: SIP/2.0/UDP 192.168.1.10:5060;rport=5060;received=198.51.100.7;branch=z9hG4bK";
let va = "Via: SIP/2.0/UDP 203.0.113.50;branch=z9hG4bK";
let Tn = "From: \"Alice\" <sip:alice@example.net>;tag=f1c2";
let Wl = "To: <sip:bob@example.net>";
let Kr = "To: <sip:bob@example.net>;tag=b8e4";
let jt = "Call-ID: call-7c2e@192.168.1.10";
let Vl = "Record-Route: <sip:203.0.113.50;lr>";
let Nr = (e, t, s) => ["v=0", `o=${e} IN IP4 ${t}`, "s=-", `c=IN IP4 ${t}`, "t=0 0", `m=audio ${s} RTP/AVP 0 101`, "a=rtpmap:0 PCMU/8000", "a=rtpmap:101 telephone-event/8000"];
let Pt = (e, t = []) => [...e, ...t.length ? ["Content-Type: application/sdp"] : [], `Content-Length: ${K(...t)}`, "", ...t];
let Qd = { client: [h, 5060], relay: [To, 5060], peer: [_l, 5060] };
let Ge = (e, t, s, n, o) => { const [a, r] = Qd[t], [i, c] = Qd[s]; return { time: x(e), src: a, dst: i, proto: o.includes("v=0") ? "SIP/SDP" : "SIP", info: n, len: `${Math.max(60, 42 + K(...o))} B`, wire: { udp: { sport: r, dport: c, data: { text: o, name: "SIP" } } } }; };
let Xd = { client: [h, 49170], toAlice: [To, 40000], toBob: [To, 40002], peer: [_l, 49172] };
let lr = (e, t, s, n, o) => { const [a, r] = Xd[t], [i, c] = Xd[s], { seq: d, ts: p, ssrc: u } = n; return { time: x(e), src: a, dst: i, proto: "RTP", info: `PT=ITU-T G.711 PCMU, SSRC=0x${u.toString(16).toUpperCase()}, Seq=${d + o}, Time=${p + 160 * o}`, len: "214 B", wire: { udp: { sport: r, dport: c, data: { rtp: { codec: "pcmu", pt: 0, seq: d + o, ts: p + 160 * o, ssrc: u, marker: o === 0, audio: 160 } } } } }; };
let Zd = { seq: 11203, ts: 54720, ssrc: 983503556 };
let Jd = { seq: 30871, ts: 913600, ssrc: 2010179931 };
let eh = (e, t) => Pt(["REGISTER sip:example.net SIP/2.0", `${Gl}-r${e}`, "Max-Forwards: 70", "From: <sip:alice@example.net>;tag=a73k", "To: <sip:alice@example.net>", "Call-ID: reg-5e1f@192.168.1.10", `CSeq: ${e} REGISTER`, "Contact: <sip:alice@192.168.1.10:5060>", ...t ? ["Authorization: Digest username=\"alice\", realm=\"example.net\", nonce=\"7b2e91c4\", uri=\"sip:example.net\", response=\"4c1e7a9d02b35f68e1a9c47d0b2f6e13\", qop=auth, nc=00000001, cnonce=\"d3f0\""] : [], "Expires: 3600"]);
let th = (e, t, s) => Pt([`SIP/2.0 ${t}`, `${bo}-r${e}`, "From: <sip:alice@example.net>;tag=a73k", "To: <sip:alice@example.net>;tag=s91d", "Call-ID: reg-5e1f@192.168.1.10", `CSeq: ${e} REGISTER`, ...s]);
let gm = Pt(["INVITE sip:bob@example.net SIP/2.0", `${Gl}-i1`, "Max-Forwards: 70", Tn, Wl, jt, "CSeq: 1 INVITE", "Contact: <sip:alice@192.168.1.10:5060>"], Nr("alice 2890 2890", "192.168.1.10", 49170));
let Sm = Pt(["SIP/2.0 100 Trying", `${bo}-i1`, Tn, Wl, jt, "CSeq: 1 INVITE"]);
let Tm = Pt(["INVITE sip:bob@192.168.0.23:5060 SIP/2.0", Vl, `${va}-p1`, `${bo}-i1`, "Max-Forwards: 69", Tn, Wl, jt, "CSeq: 1 INVITE", "Contact: <sip:alice@192.168.1.10:5060>"], Nr("alice 2890 2890", To, 40002));
let sh = (e, t) => Pt([`SIP/2.0 ${e}`, `${va}-p1`, `${bo}-i1`, Vl, Tn, Kr, jt, "CSeq: 1 INVITE", "Contact: <sip:bob@192.168.0.23:5060>"], t);
let nh = (e, t) => Pt([`SIP/2.0 ${e}`, `${bo}-i1`, Vl, Tn, Kr, jt, "CSeq: 1 INVITE", "Contact: <sip:bob@192.168.0.23:5060>"], t);
let bm = Pt(["ACK sip:bob@192.168.0.23:5060 SIP/2.0", `${Gl}-a1`, "Route: <sip:203.0.113.50;lr>", "Max-Forwards: 70", Tn, Kr, jt, "CSeq: 1 ACK"]);
let vm = Pt(["ACK sip:bob@192.168.0.23:5060 SIP/2.0", `${va}-p2`, `${bo}-a1`, "Max-Forwards: 69", Tn, Kr, jt, "CSeq: 1 ACK"]);
let Br = "From: <sip:bob@example.net>;tag=b8e4";
let _r = "To: \"Alice\" <sip:alice@example.net>;tag=f1c2";
let km = Pt(["BYE sip:alice@192.168.1.10:5060 SIP/2.0", "Via: SIP/2.0/UDP 192.168.0.23:5060;rport;branch=z9hG4bK-b1", "Route: <sip:203.0.113.50;lr>", "Max-Forwards: 70", Br, _r, jt, "CSeq: 1 BYE"]);
let Yl = "Via: SIP/2.0/UDP 192.168.0.23:5060;rport=5060;received=198.51.100.200;branch=z9hG4bK-b1";
let Pm = Pt(["BYE sip:alice@192.168.1.10:5060 SIP/2.0", `${va}-p3`, Yl, "Max-Forwards: 69", Br, _r, jt, "CSeq: 1 BYE"]);
let Am = Pt(["SIP/2.0 200 OK", `${va}-p3`, Yl, Br, _r, jt, "CSeq: 1 BYE"]);
let Em = Pt(["SIP/2.0 200 OK", Yl, Br, _r, jt, "CSeq: 1 BYE"]);
let xm = { id: "sip", name: "SIP", title: "Internet Phone Calls", layer: 7, nodes: ["client", "router", "internet", "relay", "remote", "peer"], lifelines: ["client", "relay", "peer"], latency: { "client-relay": 0.02, "relay-peer": 0.025 }, labels: { client: ["Alice", h], relay: ["SIP Server", To], remote: ["Bob\u2019s Router", _l], peer: ["Bob", "192.168.0.23"] }, legend: [["amber", "Requests"], ["violet", "Responses"], ["green", "Voice (RTP)"]], overview: { full: "Session Initiation Protocol", description: "SIP sets up phone calls over the internet: office desk phones, phone apps and the providers behind them. A phone signs in with its provider\u2019s SIP server. To call someone it sends an INVITE; the other phone rings and answers, and the two agree on how to send the voice, which then flows as RTP. The messages are plain text, a lot like HTTP.", facts: [["Layer", "Application (Layer 7)"], ["Port", "UDP or TCP 5060"], ["Call setup", "INVITE, 180, 200, ACK"], ["Voice", "RTP, described by SDP"], ["Codec here", "G.711, 64 kbit/s"], ["Defined In", "RFC 3261"]] }, outro: { title: "Call ended", desc: "Signed in, rang, talked, hung up", text: "Alice\u2019s phone signed in with a password it never sent, invited Bob\u2019s phone through the SIP server, heard it ring, and talked over RTP until Bob hung up with a BYE. SIP only set the call up and took it down; the voice travelled as packets of its own. Press REPLAY to watch it again.", facts: [["Requests", "REGISTER, INVITE, ACK, BYE"], ["Voice", "50 packets a second each way"], ["Through", "The provider\u2019s server"], ["Encrypted", "No (SIPS and SRTP add it)"]] }, start: { nodes: ["client"], frame: "client" }, steps: [{ title: "Sign In", desc: "The phone tells the server where it is", detail: "Alice\u2019s phone, an app on her laptop, registers with her provider\u2019s SIP server: alice@example.net can be reached here. The server answers 401 with a challenge, so the phone asks again with a hash made from the challenge and its password. 200 OK: registered for an hour.", facts: [["Port", "UDP 5060"], ["Login", "A hash, not the password"], ["Good for", "3600 s, then again"]], events: [{ type: "show", nodes: ["router", "internet", "relay"], frame: "sipserver" }, l("client", "relay", "amber", "REGISTER", ["alice@example.net", "is here"], Ge(0, "client", "relay", "Request: REGISTER sip:example.net", eh(1, !1))), l("relay", "client", "violet", "401", ["Unauthorized", "with a challenge"], Ge(0.021, "relay", "client", "Status: 401 Unauthorized", th(1, "401 Unauthorized", ["WWW-Authenticate: Digest realm=\"example.net\", nonce=\"7b2e91c4\", qop=\"auth\", algorithm=MD5"]))), l("client", "relay", "amber", "REGISTER", ["again, with a hash"], Ge(0.042, "client", "relay", "Request: REGISTER sip:example.net", eh(2, !0))), l("relay", "client", "violet", "200 OK", ["registered"], Ge(0.063, "relay", "client", "Status: 200 OK (REGISTER)", th(2, "200 OK", ["Contact: <sip:alice@192.168.1.10:5060>;expires=3600"])))] }, { title: "Call Bob", desc: "An INVITE, passed on by the server", detail: "Alice calls bob@example.net. Her INVITE carries SDP: G.711 audio, sent to her phone. The server answers 100 Trying, finds where Bob\u2019s phone registered and passes the INVITE on, with its own Via and Record-Route and its own address in the SDP: the voice will go through it.", facts: [["To", "sip:bob@example.net"], ["Offer (SDP)", "G.711, port 49170"], ["100 Trying", "Stops Alice resending"]], events: [{ type: "show", nodes: ["remote", "peer"], frame: "sip" }, l("client", "relay", "amber", "INVITE", ["call bob@example.net", "SDP: G.711 audio"], Ge(2.5, "client", "relay", "Request: INVITE sip:bob@example.net", gm)), l("relay", "client", "violet", "100 TRYING", [], Ge(2.521, "relay", "client", "Status: 100 Trying", Sm), { quick: !0 }), l("relay", "peer", "amber", "INVITE", ["passed on to Bob", "voice via the server"], Ge(2.521, "relay", "peer", "Request: INVITE sip:bob@192.168.0.23:5060", Tm))] }, { title: "Ringing", desc: "The answer retraces the route", detail: "Bob\u2019s phone starts ringing and says so: 180 Ringing. Responses follow the Via headers back the way the request came, so it goes to the server, which removes its own Via and passes it on to Alice. Her phone plays the ringing tone.", facts: [["Response", "180 Ringing"], ["Route back", "The Via headers, in reverse"], ["Alice hears", "The ringing tone"]], events: [l("peer", "relay", "violet", "180 RINGING", ["Bob\u2019s phone rings"], Ge(2.56, "peer", "relay", "Status: 180 Ringing", sh("180 Ringing"))), l("relay", "client", "violet", "180 RINGING", ["to Alice"], Ge(2.586, "relay", "client", "Status: 180 Ringing", nh("180 Ringing")))] }, { title: "Answered", desc: "200 OK, then ACK", detail: "Bob picks up. His 200 OK carries his SDP answer: G.711, sent to his phone. The server swaps in its own address again before passing it to Alice. Her phone confirms with an ACK, which the server passes to Bob. The call is set up.", facts: [["Answer (SDP)", "G.711, port 49172"], ["Confirmed by", "ACK"], ["Voice goes to", "The server, ports 40000, 40002"]], events: [l("peer", "relay", "violet", "200 OK", ["Bob answers", "SDP: G.711 audio"], Ge(6.32, "peer", "relay", "Status: 200 OK (INVITE)", sh("200 OK", Nr("bob 4410 4410", "192.168.0.23", 49172)))), l("relay", "client", "violet", "200 OK", ["answered", "voice via the server"], Ge(6.346, "relay", "client", "Status: 200 OK (INVITE)", nh("200 OK", Nr("bob 4410 4410", To, 40000)))), l("client", "relay", "amber", "ACK", [], Ge(6.367, "client", "relay", "Request: ACK sip:bob@192.168.0.23:5060", bm), { quick: !0 }), l("relay", "peer", "amber", "ACK", [], Ge(6.388, "relay", "peer", "Request: ACK sip:bob@192.168.0.23:5060", vm), { quick: !0 })] }, { title: "Talking", desc: "Voice flows as RTP", detail: "Now the voice: every 20 ms each phone sends an RTP packet with 160 bytes of G.711 sound, a sequence number and a timestamp, over UDP. They go to the server, which passes them on to the other phone. SIP stays quiet while they talk.", facts: [["Every", "20 ms, 160 bytes of sound"], ["Carried by", "RTP over UDP"], ["SIP meanwhile", "Nothing to say"]], events: [l("client", "relay", "green", "VOICE", ["20 ms of Alice"], lr(6.42, "client", "toAlice", Zd, 0)), l("relay", "peer", "green", "VOICE", ["20 ms of Alice"], lr(6.441, "toBob", "peer", Zd, 0), { quick: !0 }), l("peer", "relay", "green", "VOICE", ["20 ms of Bob"], lr(6.47, "peer", "toBob", Jd, 0)), l("relay", "client", "green", "VOICE", ["20 ms of Bob"], lr(6.496, "toAlice", "client", Jd, 0), { quick: !0 })] }, { title: "Hang Up", desc: "BYE, and 200 OK", detail: "Bob hangs up: his phone sends BYE, routed through the server as the Record-Route asked, and Alice\u2019s phone answers 200 OK. Both stop sending voice. The call took four kinds of request; the voice itself was never part of SIP.", facts: [["Request", "BYE"], ["Answer", "200 OK"], ["Then", "No more RTP"]], events: [l("peer", "relay", "amber", "BYE", ["Bob hangs up"], Ge(9.8, "peer", "relay", "Request: BYE sip:alice@192.168.1.10:5060", km)), l("relay", "client", "amber", "BYE", ["to Alice"], Ge(9.826, "relay", "client", "Request: BYE sip:alice@192.168.1.10:5060", Pm)), l("client", "relay", "violet", "200 OK", [], Ge(9.847, "client", "relay", "Status: 200 OK (BYE)", Am), { quick: !0 }), l("relay", "peer", "violet", "200 OK", [], Ge(9.868, "relay", "peer", "Status: 200 OK (BYE)", Em), { quick: !0 })] }] };
let ao = null;
let sy = (e, t) => t ? e.replace(/\{(\w+)\}/g, (s, n) => n in t ? t[n] : s) : e;
function S(e, t) { if (typeof e != "string" || !e)
    return e; let s = e; if (ao) {
    const n = ao.strings[e];
    if (n !== void 0)
        s = n;
    else
        for (const [o, a] of ao.patterns)
            if (o.test(e)) {
                s = e.replace(o, a);
                break;
            }
} return s = sy(s, t), ao?.post ? ao.post(s) : s; }
;
let zy = Math.cos(Math.PI / 6);
let Qy = 0.5;
let ss = "var(--k-line-1b3fae)";
function bn(e, t) { return (s, n, o = 0) => [e + (s - n) * zy, t + (s + n) * Qy - o]; }
;
let Nu = ([e, t]) => `${e.toFixed(2)},${t.toFixed(2)}`;
let ht = (e, t = "") => `<polygon points="${e.map(Nu).join(" ")}" ${t}/>`;
let Tt = (e, t = "") => `<polyline points="${e.map(Nu).join(" ")}" fill="none" ${t}/>`;
function Vs(e, t, s, n, o, a, r) { return { top: (i, c) => e(t + i, s + c, n + r), left: (i, c) => e(t + i, s + a, n + c), right: (i, c) => e(t + o, s + a - i, n + c) }; }
;
let V = (e, t, s, n, o, a = "") => ht([e(t, s), e(t + n, s), e(t + n, s + o), e(t, s + o)], a);
function yn(e, t, s, n, o = "") { const a = []; for (let r = 0; r < 28; r++) {
    const i = r / 28 * Math.PI * 2;
    a.push(e(t + n * Math.cos(i), s + n * Math.sin(i)));
} return ht(a, o); }
;
function pt(e, t, s, n, o, a, r, i = {}) { const { top: c = "var(--k-fill-f4f7fe)", left: d = "var(--k-fill-e5edfc)", right: p = "var(--k-fill-d0def8)", stroke: u = ss, sw: y = 1.7 } = i, T = `stroke="${u}" stroke-width="${y}" stroke-linejoin="round"`; return [ht([e(t, s, n + r), e(t + o, s, n + r), e(t + o, s + a, n + r), e(t, s + a, n + r)], `fill="${c}" ${T}`), ht([e(t, s + a, n), e(t + o, s + a, n), e(t + o, s + a, n + r), e(t, s + a, n + r)], `fill="${d}" ${T}`), ht([e(t + o, s + a, n), e(t + o, s, n), e(t + o, s, n + r), e(t + o, s + a, n + r)], `fill="${p}" ${T}`)].join(""); }
;
function Xy(e, t, s, n, o, a, r) { let i = ""; for (let c = a; c < n; c += a)
    i += Tt([e(t + c, s), e(t + c, s + o)], r); for (let c = a; c < o; c += a)
    i += Tt([e(t, s + c), e(t + n, s + c)], r); return i; }
;
let ee = `stroke="${ss}"`;
let Wt = `${ee} stroke-width="1.3" stroke-linejoin="round"`;
let ns = { top: "url(#face-top)", left: "url(#face-left)", right: "url(#face-right)" };
let vn = (e, t, s, n, o, a) => ht([e(t + n, s), e(t + n + a, s), e(t + n + a, s + o), e(t + n, s + o)], "class=\"iso-shadow\"");
function eo(e, t, { antenna: s = !0 } = {}) { const n = bn(e, t), o = 70, a = 70, r = 33, i = Vs(n, 0, 0, 0, o, a, r); let c = vn(n, 0, 0, o, a, 34); c += pt(n, 0, 0, 0, o, a, r, { ...ns, sw: 2.2 }); const d = [[9, 7], [19.5, 5], [28, 7], [39, 5]]; for (const [m, w] of d)
    c += V(i.top, m, 30.5, w, 5, `fill="var(--k-fill-a9c0ee)" ${ee} stroke-width="1.5"`); c += V(i.top, 30, 32, 3, 2, `fill="${ss}" stroke="none"`); const p = i.left; c += yn(p, 9.5, 17, 5, `fill="none" ${ee} stroke-width="2.6"`), c += V(p, 17, 13, 3.6, 8, `fill="${ss}" stroke="none"`), c += V(p, 15.5, 20, 6.6, 2, `fill="${ss}" stroke="none"`), c += V(p, 15.5, 11.5, 6.6, 2, `fill="${ss}" stroke="none"`), c += V(p, 30, 8, 13, 11, `fill="var(--k-fill-f4f7fe)" ${ee} stroke-width="2"`); const u = i.right; c += V(u, 9, 9, 52, 15, `fill="var(--k-fill-e8effd)" ${ee} stroke-width="2"`), c += V(u, 13, 12, 44, 9, `fill="var(--k-fill-c4d5f6)" ${Wt}`); for (let m = 0; m < 3; m++)
    c += Tt([u(16, 14 + m * 2.6), u(54, 14 + m * 2.6)], "stroke=\"var(--k-line-8ea9e2)\" stroke-width=\"0.9\""); if (!s)
    return `<g class="device router">${c}</g>`; const [y, T] = i.top(16, 8); return c += `<ellipse cx="${y}" cy="${T}" rx="5.2" ry="2.8" fill="var(--k-fill-c9d8f6)" ${ee} stroke-width="1.5"/>`, c += `<path d="M${y - 3.2},${T} L${y - 1.4},${T - 40} L${y + 1.4},${T - 40} L${y + 3.2},${T} Z" fill="var(--k-fill-c9d8f6)" ${ee} stroke-width="1.6" stroke-linejoin="round"/>`, c += `<circle cx="${y}" cy="${T - 43.5}" r="4" fill="var(--k-fill-f4f7fe)" ${ee} stroke-width="1.8"/>`, `<g class="device router">${c}</g>`; }
;
function Zy(e, t) { const s = bn(e, t), n = 84, o = 38, a = 13, r = Vs(s, 0, 0, 0, n, o, a); let i = vn(s, 0, 0, n, o, 24); i += pt(s, 0, 0, 0, n, o, a, { ...ns, sw: 2.1 }); const c = r.left; i += yn(c, 6, 6.5, 2.6, `fill="none" ${ee} stroke-width="1.6"`); for (let p = 0; p < 8; p++) {
    const u = 12.5 + p * 8.7;
    i += V(c, u, 2.6, 6.8, 7, `fill="var(--k-fill-f4f7fe)" ${ee} stroke-width="1.3"`), i += V(c, u + 1.7, 4, 3.4, 2.9, "fill=\"var(--k-fill-c4d5f6)\" stroke=\"none\""), i += V(r.top, u + 1.6, o - 5.4, 3.6, 2.4, `fill="var(--k-fill-a9c0ee)" ${ee} stroke-width="1"`);
} i += V(r.top, 9, 7, n - 18, o - 17, "fill=\"none\" stroke=\"var(--k-line-8ea9e2)\" stroke-width=\"1\""); const d = r.right; for (let p = 0; p < 3; p++)
    i += V(d, 7 + p * 8, 4, 4.2, 5.4, `fill="var(--k-fill-c4d5f6)" ${Wt}`); return `<g class="device switch">${i}</g>`; }
;
function Jy(e, t) { const s = bn(e, t); let n = vn(s, 4, 4, 34, 34, 22); n += pt(s, 4, 4, 0, 34, 34, 5, { ...ns, sw: 1.9 }), n += pt(s, 17, 17, 5, 8, 8, 20, { ...ns, sw: 1.7 }); const o = 62, a = 30, r = 26, i = 25, c = Vs(s, -6, 6, i, o, a, r); n += pt(s, -6, 6, i, o, a, r, { ...ns, sw: 2.1 }); const d = c.left; n += yn(d, 13, 13, 9.5, `fill="var(--k-fill-f4f7fe)" ${ee} stroke-width="2"`), n += yn(d, 13, 13, 6, `fill="var(--k-fill-c4d5f6)" ${ee} stroke-width="1.5"`), n += yn(d, 13, 13, 2.4, `fill="${ss}" stroke="none"`), n += yn(d, 28, 19, 1.8, `fill="var(--k-fill-a9c0ee)" ${ee} stroke-width="1"`); for (let p = 0; p < 3; p++)
    n += V(d, 36 + p * 7, 6, 3.5, 13, `fill="var(--k-fill-c4d5f6)" ${Wt}`); return n += pt(s, -12, 4, i + r, o + 8, a + 4, 3, { top: "var(--k-fill-f4f7fe)", left: "var(--k-fill-e5edfc)", right: "var(--k-fill-d0def8)", sw: 1.6 }), `<g class="device camera">${n}</g>`; }
;
function ew(e, t) { const s = bn(e, t); let n = vn(s, 0, 0, 80, 60, 26); n += pt(s, 30, 18, 0, 22, 14, 3, { ...ns, sw: 1.6 }), n += pt(s, 38, 22, 3, 6, 5, 9, { ...ns, sw: 1.5 }); const o = 82, a = 6, r = 52, i = 12, c = Vs(s, 0, 20, i, o, a, r); n += pt(s, 0, 20, i, o, a, r, { ...ns, sw: 2.1 }); const d = c.left; n += V(d, 4, 4, o - 8, r - 8, `fill="var(--k-fill-dce6fb)" ${ee} stroke-width="1.5"`), n += V(d, 10, 30, 20, 12, "fill=\"var(--k-fill-a9c0ec)\" stroke=\"none\""); for (let u = 0; u < 3; u++)
    n += Tt([d(36, 38 - u * 6), d(70, 38 - u * 6)], "stroke=\"var(--k-line-a9c0ec)\" stroke-width=\"2.6\" stroke-linecap=\"round\""); const p = Vs(s, 18, 40, 0, 46, 26, 9); return n += pt(s, 18, 40, 0, 46, 26, 9, { ...ns, sw: 1.9 }), n += V(p.left, 5, 3, 14, 3.4, `fill="var(--k-fill-c4d5f6)" ${Wt}`), n += yn(p.left, 38, 4.6, 1.6, `fill="var(--k-fill-a9c0ee)" ${ee} stroke-width="1"`), `<g class="device tv">${n}</g>`; }
;
function to(e, t) { const s = bn(e, t), n = 40.5, o = 40.5, a = 13.6, r = 2.9; let i = vn(s, 0, 0, n, o, 30); i += pt(s, 1.5, 1.5, 0, n - 3, o - 3, a * 3 + r * 2, { top: "var(--k-fill-2f55c2)", left: "var(--k-fill-2f55c2)", right: "var(--k-fill-24479f)" }); for (let c = 0; c < 3; c++) {
    const d = c * (a + r), p = Vs(s, 0, 0, d, n, o, a);
    i += pt(s, 0, 0, d, n, o, a, { ...ns, sw: 1.9 }), c === 0 ? (i += V(p.left, 4, 3.8, 7, 5.6, `fill="var(--k-fill-5ed6ea)" ${Wt}`), i += V(p.left, 13, 3.8, 9, 5.6, `fill="var(--k-fill-d7e3fa)" ${Wt}`), i += V(p.left, 24, 3.8, 6, 5.6, `fill="var(--k-fill-5ed6ea)" ${Wt}`)) : (i += V(p.left, 4, 3.8, 27, 5.6, `fill="var(--k-fill-5ed6ea)" ${Wt}`), i += V(p.left, 4, 3.8, 9, 5.6, "fill=\"var(--k-fill-a6eef6)\" stroke=\"none\"")), i += V(p.right, 4, 3.8, 32, 5.6, `fill="var(--k-fill-9fbcf0)" ${Wt}`), c === 2 && (i += V(p.top, 8.5, 8.5, 23.5, 23.5, `fill="var(--k-fill-dfe8fb)" ${ee} stroke-width="1.6"`), i += Xy(p.top, 8.5, 8.5, 23.5, 23.5, 2.6, "stroke=\"var(--k-line-7d9be0)\" stroke-width=\"0.6\""));
} return `<g class="device dns">${i}</g>`; }
;
function Li(e, t) { const s = bn(e, t), n = 56.6, o = 56.6, a = 70, r = Vs(s, 0, 0, 0, n, o, a); let i = vn(s, 0, 0, n, o, 40); i += pt(s, 0, 0, 0, n, o, a, { top: "url(#face-top)", left: "var(--k-fill-f4f8ff)", right: "url(#face-right)", sw: 2.3 }), i += V(r.top, 10, 10, 37, 37, `fill="var(--k-fill-c9d8f4)" ${ee} stroke-width="1.2"`); for (let u = 2.2; u < 37; u += 2.2)
    i += Tt([r.top(10 + u, 10), r.top(10 + u, 47)], "stroke=\"var(--k-line-9db5e6)\" stroke-width=\"0.7\""); const c = r.left; for (let u = 0; u < 3; u++) {
    const y = 6 + u * 20.5;
    i += V(c, 4.5, y, 47.5, 17, `fill="var(--k-fill-f5f8ff)" ${ee} stroke-width="2"`), i += V(c, 7.5, y + 3, 41.5, 11, `fill="var(--k-fill-e3ebfc)" ${Wt}`);
    const T = [[10, 5], [16, 3], [21, 3], [36, 3.4]];
    for (const [m, w] of T)
        i += V(c, m, y + 5, w, 7, "fill=\"var(--k-fill-3d63c9)\" stroke=\"none\"");
    i += V(c, 26, y + 6, 7, 5, "fill=\"var(--k-fill-a7bff0)\" stroke=\"none\"");
} const d = r.right, p = `fill="none" ${ee} stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"`; return i += V(d, 8, 34, 40, 27, `fill="var(--k-fill-c7d8f7)" ${p}`), i += Tt([d(8, 52), d(30, 52), d(30, 46), d(48, 46)], p), i += Tt([d(14, 40), d(26, 40), d(26, 34)], p), i += Tt([d(36, 61), d(36, 54), d(44, 54)], p), i += V(d, 8, 9, 16, 15, `fill="var(--k-fill-c7d8f7)" ${p}`), i += V(d, 30, 9, 16, 15, `fill="var(--k-fill-c7d8f7)" ${p}`), i += Tt([d(30, 19), d(36, 19), d(36, 24)], p), i += `<circle cx="${d(47, 1)[0]}" cy="${d(47, 1)[1]}" r="2.6" fill="${ss}"/>`, `<g class="device web">${i}</g>`; }
;
function fh(e, t) { const s = bn(e, t), n = 56, o = 86, a = 5, r = Vs(s, 0, 0, 0, n, o, a); let i = vn(s, -4, 0, n + 4, o, 30); i += ht([s(-4, o), s(n, o), s(n + 10, o + 8), s(-4, o + 8)], "class=\"iso-shadow\""); const c = 64, d = 3, p = 3, u = 82, y = A => (N, L) => s(A - d * L / c, p + u - N, a + L), T = y(-7), m = y(0), w = (A, N, L, Q, ne) => [A(N, L), A(N + Q, L), A(N + Q, L + ne), A(N, L + ne)]; i += ht(w(T, 0, 0, u, c), `fill="var(--k-fill-e2ebfc)" ${ee} stroke-width="2" stroke-linejoin="round"`), i += ht([T(0, 0), m(0, 0), m(0, c), T(0, c)], `fill="var(--k-fill-cddcf8)" ${ee} stroke-width="1.6" stroke-linejoin="round"`), i += ht([T(0, c), m(0, c), m(u, c), T(u, c)], `fill="var(--k-fill-cddcf8)" ${ee} stroke-width="1.6" stroke-linejoin="round"`), i += ht(w(m, 0, 0, u, c), `fill="var(--k-fill-f4f7fe)" ${ee} stroke-width="2" stroke-linejoin="round"`), i += ht(w(m, 4.5, 5, u - 9, c - 9.5), `fill="var(--k-fill-dce6fb)" ${ee} stroke-width="1.5" stroke-linejoin="round"`), i += ht(w(m, 4.5, c - 14, u - 9, 9.5), `fill="var(--k-fill-f2f6fe)" ${ee} stroke-width="1.2" stroke-linejoin="round"`), i += Tt([m(9, c - 9.3), m(24, c - 9.3)], "stroke=\"var(--k-line-9db5e8)\" stroke-width=\"2.2\" stroke-linecap=\"round\""), i += "<g class=\"screen-content\">", i += ht(w(m, 10, 13, 22, 24), "fill=\"var(--k-fill-a9c0ec)\" stroke=\"none\""); for (let A = 0; A < 4; A++)
    i += Tt([m(38, 33 - A * 6), m(68, 33 - A * 6)], "stroke=\"var(--k-line-a9c0ec)\" stroke-width=\"3.2\" stroke-linecap=\"round\" pathLength=\"1\""); i += "</g>", i += pt(s, 0, 0, 0, n, o, a, { top: "var(--k-fill-f5f8ff)", left: "var(--k-fill-dfe8fc)", right: "var(--k-fill-cddcf8)", sw: 2.1 }); const k = r.top; i += V(k, 6, 9, 27, 68, `fill="var(--k-fill-dce7fb)" ${ee} stroke-width="1.6"`); for (let A = 6 + 5.4; A < 33; A += 5.4)
    i += Tt([k(A, 9), k(A, 77)], `stroke="${ss}" stroke-width="0.9"`); for (let A = 9 + 4.85; A < 77; A += 4.85)
    i += Tt([k(6, A), k(33, A)], `stroke="${ss}" stroke-width="0.9"`); return i += V(k, 38, 28, 13, 30, `fill="var(--k-fill-c3d4f5)" ${Wt}`), `<g class="device laptop">${i}</g>`; }
;
function tw(e, t) {
    const s = [[-60, 10, 21], [-32, -16, 20], [-6, -36, 17], [22, -36, 26], [46, -16, 20], [58, 3, 22], [40, 22, 24], [-24, 24, 24], [8, 2, 32], [-20, 6, 26]], n = (i, c = 0, d = 0) => s.map(([p, u, y]) => `<circle cx="${e + p + c}" cy="${t + u + d}" r="${y}" ${i}/>`).join(""), o = e + 20, a = t, r = 19.5;
    return `<g class="device cloud">
    <clipPath id="cloud-clip">${n("")}</clipPath>
    <ellipse cx="${e + 12}" cy="${t + 44}" rx="80" ry="10" class="iso-shadow round"/>
    ${n(`fill="var(--k-fill-fdfdff)" ${ee} stroke-width="4.6"`)}
    <g clip-path="url(#cloud-clip)">
      ${n("fill=\"var(--k-fill-e3eaf8)\"")}
      ${n("fill=\"var(--k-fill-fdfdff)\"", 3, -4)}
    </g>
    <g fill="none" ${ee} stroke-width="2.4" stroke-linecap="round">
      <circle cx="${o}" cy="${a}" r="${r}" fill="var(--k-fill-fdfdff)"/>
      <ellipse cx="${o}" cy="${a}" rx="8.5" ry="${r}"/>
      <line x1="${o}" y1="${a - r}" x2="${o}" y2="${a + r}"/>
      <path d="M${o - r},${a} H${o + r}"/>
      <path d="M${o - 16},${a - 10} Q${o},${a - 5} ${o + 16},${a - 10} M${o - 16},${a + 10} Q${o},${a + 15} ${o + 16},${a + 10}"/>
    </g>
  </g>`;
}
;
let sw = [45, 66, 810, 490];
let mh = [450, 311];
let yh = "x=\"-500\" y=\"-500\" width=\"1900\" height=\"1500\"";
let gs = { idle: "var(--k-line-bccae6)", navy: "#0b3aa8", blue: "#1f6fe8", green: "#12a56b", amber: "#f2ac0a", violet: "#7656e0", teal: "#0e95a3", slate: "#5d6f95" };
function qe(e, t, [s, n], [o, a], r = 5.5) { const i = Math.hypot(o - s, a - n), c = -(a - n) / i * r, d = (o - s) / i * r; return { [`${e}>${t}`]: [s + c, n + d, o + c, a + d], [`${t}>${e}`]: [o - c, a - d, s - c, n - d] }; }
;
let aa = { "client>router": [262, 430, 371, 383], "router>client": [376, 355, 268, 403], "router>internet": [508.4, 357.1, 668.4, 434.8], "internet>router": [663.6, 444.6, 503.6, 366.9], "internet>dns": [690, 418, 690, 231], "dns>internet": [712, 229, 712, 404], "internet>web": [776, 418, 776, 254], "web>internet": [797, 264, 797, 438], ...qe("internet", "root", [799, 432], [928, 316]), ...qe("internet", "tld", [812, 457], [968, 440]), ...qe("internet", "auth", [796, 492], [925, 580]), ...qe("internet", "mx", [812, 455], [956, 395]), "internet>relay": [690, 418, 690, 231], "relay>internet": [712, 229, 712, 404], ...qe("web", "app", [868, 240], [936, 292]), ...qe("router", "lan", [398, 318], [356, 262]), ...qe("router", "isp", [492, 392], [548, 428]), ...qe("isp", "transit", [640, 418], [706, 374]), ...qe("transit", "hosting", [802, 374], [836, 410]), ...qe("hosting", "app", [924, 414], [950, 364]), ...qe("client", "switch", [247, 402], [271, 370]), ...qe("switch", "lan", [304, 314], [324, 266]), ...qe("switch", "router", [337, 366], [386, 389]), ...qe("router", "cam", [398, 318], [356, 262]), ...qe("switch", "stb", [304, 314], [324, 266]), ...qe("router", "bng", [492, 392], [653, 460]), ...qe("internet", "remote", [800, 440], [930, 394]), ...qe("remote", "peer", [1035, 388], [1095, 420]) };
let nw = { "client>dns": ["client>router", "router>internet", "internet>dns"], "dns>client": ["dns>internet", "internet>router", "router>client"], "client>web": ["client>router", "router>internet", "internet>web"], "web>client": ["web>internet", "internet>router", "router>client"], "dns>root": ["dns>internet", "internet>root"], "root>dns": ["root>internet", "internet>dns"], "dns>tld": ["dns>internet", "internet>tld"], "tld>dns": ["tld>internet", "internet>dns"], "dns>auth": ["dns>internet", "internet>auth"], "auth>dns": ["auth>internet", "internet>dns"], "client>router": ["client>router"], "router>client": ["router>client"], "client>internet": ["client>router", "router>internet"], "internet>client": ["internet>router", "router>client"], "router>web": ["router>internet", "internet>web"], "web>router": ["web>internet", "internet>router"], "web>dns": ["web>internet", "internet>dns"], "dns>web": ["dns>internet", "internet>web"], "web>mx": ["web>internet", "internet>mx"], "mx>web": ["mx>internet", "internet>web"], "client>relay": ["client>router", "router>internet", "internet>relay"], "relay>client": ["relay>internet", "internet>router", "router>client"], "relay>web": ["relay>internet", "internet>web"], "web>relay": ["web>internet", "internet>relay"], "web>app": ["web>app"], "app>web": ["app>web"], "client>lan": ["client>router", "router>lan"], "lan>client": ["lan>router", "router>client"], "router>lan": ["router>lan"], "lan>router": ["lan>router"], "client>switch": ["client>switch"], "switch>client": ["switch>client"], "switch>lan": ["switch>lan"], "lan>switch": ["lan>switch"], "switch>router": ["switch>router"], "router>switch": ["router>switch"], "router>isp": ["router>isp"], "isp>router": ["isp>router"], "router>bng": ["router>bng"], "bng>router": ["bng>router"], "client>cam": ["client>router", "router>cam"], "cam>client": ["cam>router", "router>client"], "switch>stb": ["switch>stb"], "stb>switch": ["stb>switch"], "isp>transit": ["isp>transit"], "transit>isp": ["transit>isp"], "hosting>transit": ["hosting>transit"], "transit>hosting": ["transit>hosting"], "client>app": ["client>router", "router>isp", "isp>transit", "transit>hosting", "hosting>app"], "app>client": ["app>hosting", "hosting>transit", "transit>isp", "isp>router", "router>client"], "client>peer": ["client>router", "router>internet", "internet>remote", "remote>peer"], "peer>client": ["peer>remote", "remote>internet", "internet>router", "router>client"], "peer>web": ["peer>remote", "remote>internet", "internet>web"], "web>peer": ["web>internet", "internet>remote", "remote>peer"], "peer>relay": ["peer>remote", "remote>internet", "internet>relay"], "relay>peer": ["relay>internet", "internet>remote", "remote>peer"] };
let ye = { internet: ["Internet", ""], client: ["Client", "192.168.1.10"], router: ["Router", "192.168.1.1"], dns: ["DNS Resolver", "8.8.8.8"], web: ["Web Server", "203.0.113.10"], root: ["Root Server", "198.41.0.4"], tld: [".com TLD Server", "192.5.6.30"], auth: ["Authoritative Server", "198.51.100.53"], mx: ["Mail Server", "198.51.100.25"], relay: ["Proxy", "192.0.2.80"], app: ["App Server", "10.0.0.20"], lan: ["File Server", "192.168.1.20"], isp: ["ISP Router", "AS 64500"], transit: ["Transit Router", "AS 64510"], hosting: ["Hosting Router", "AS 64511"], remote: ["Their Router", "198.51.100.200"], peer: ["Their Laptop", "192.168.0.23"], switch: ["Switch", "8 ports"], bng: ["Access Server", "198.51.100.1"], cam: ["IP Camera", "192.168.1.64"], stb: ["TV Box", "192.168.1.30"] };
let wh = [728, 460];
let gh = [701, 185];
let aw = [812, 203];
let rw = [960, 300];
let iw = [1005, 430];
let lw = [960, 575];
let cw = [1010, 380];
let dw = [985, 300];
let hw = [330, 215];
let pw = [595, 430];
let uw = [755, 330];
let fw = [880, 430];
let mw = [985, 330];
let Sh = [1160, 430];
let yw = [262, 314];
let ww = [700, 462];
let gw = [330, 218];
let Sw = [324, 191];
let Ii = { client: [214, 446], dns: [701, 180], router: [440, 360], internet: [732, 458], web: [812, 206], root: [960, 296], tld: [1005, 426], auth: [960, 571], mx: [1010, 378], relay: [701, 180], app: [985, 303], lan: [330, 212], isp: [595, 451], transit: [755, 351], hosting: [880, 451], remote: [985, 351], peer: [1186, 430], switch: [282, 338], bng: [700, 483], cam: [332, 208], stb: [330, 200] };
let Tw = { client: { x: 205, y: 372, side: "top" }, router: { x: 440, y: 290, side: "top" }, web: { x: 758, y: 200, side: "left" }, dns: { x: 662, y: 212, side: "left" }, internet: { x: 732, y: 396, side: "top" }, mx: { x: 955, y: 345, side: "left" }, relay: { x: 662, y: 212, side: "left" }, app: { x: 985, y: 226, side: "top" }, lan: { x: 330, y: 160, side: "top" }, isp: { x: 595, y: 396, side: "top" }, transit: { x: 755, y: 262, side: "top" }, hosting: { x: 880, y: 396, side: "top" }, remote: { x: 985, y: 262, side: "top" }, peer: { x: 1186, y: 350, side: "top" }, switch: { x: 282, y: 300, side: "top" }, bng: { x: 700, y: 427, side: "top" }, cam: { x: 330, y: 158, side: "top" }, stb: { x: 330, y: 132, side: "top" } };
let Th = { client: ["client"], local: ["client", "router"], lookup: ["client", "router", "internet", "dns"], root: ["client", "router", "internet", "dns", "root"], tld: ["client", "router", "internet", "dns", "root", "tld"], path: ["client", "router", "internet", "web"], mailhost: ["client", "router", "internet", "dns", "web"], servers: ["internet", "dns", "web", "mx"], relay: ["client", "router", "internet", "relay"], backend: ["internet", "web", "app"], office: ["client", "router", "lan"], bgp: ["isp", "transit", "hosting", "app"], route: ["client", "router", "isp", "transit", "hosting", "app"], call: ["client", "router", "internet", "relay", "web", "remote", "peer"], switched: ["client", "switch", "lan", "router"], uplink: ["client", "switch", "lan", "router", "isp"], access: ["client", "router", "bng"], line: ["router", "bng"], camera: ["client", "router", "cam"], tvbox: ["client", "switch", "stb", "router"], tvlink: ["client", "switch", "stb", "router", "isp"], sipserver: ["client", "router", "internet", "relay"], sip: ["client", "router", "internet", "relay", "remote", "peer"], full: ["client", "switch", "router", "lan", "cam", "stb", "isp", "bng", "transit", "hosting", "dns", "relay", "internet", "web", "app", "root", "tld", "auth", "mx", "remote", "peer"] };
let Pe = (e, t, s, n, o = "start", a = "left-bottom") => `<g class="node-label" data-origin="${a}"><text class="node-name" x="${e}" y="${t}" text-anchor="${o}">${S(s)}</text>` + (n ? `<text class="node-ip" x="${e}" y="${t + 18}" text-anchor="${o}">${n}</text>` : "") + "</g>";
function bw() {
    const e = t => `<marker id="head-${t}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
       <path d="M0,0.6 L10,5 L0,9.4 Z" fill="${gs[t]}"/></marker>`;
    return `<defs>
    ${Object.keys(gs).map(e).join("")}
    <pattern id="iso-grid" width="62.354" height="36" patternUnits="userSpaceOnUse" x="9" y="4">
      <path d="M0,0 L62.354,36 M62.354,0 L0,36" stroke="var(--k-line-e4eaf5)" stroke-width="1"/>
    </pattern>
    <!-- the grid fades into the panel towards the edges -->
    <radialGradient id="grid-vignette" gradientUnits="userSpaceOnUse" cx="${mh[0]}" cy="${mh[1]}" r="560">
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
;
let vw = `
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
let Ae = (e, t) => `<g class="node" data-node="${e}">${t}</g>`;
function kw() {
    const e = Object.entries(aa).map(([t, s]) => { const [n, o, a, r] = s.map(i => i.toFixed(1)); return `<path class="lane" data-lane="${t}" d="M${n},${o} L${a},${r}" marker-end="url(#head-idle)"/>`; }).join("");
    return `
  <svg class="network is-booting" viewBox="${sw.join(" ")}" preserveAspectRatio="xMidYMid meet" data-t-label="Network diagram" aria-label="${S("Network diagram")}">
    ${bw()}
    <rect ${yh} fill="url(#iso-grid)"/>
    <rect ${yh} fill="url(#grid-vignette)"/>
    <g class="lanes">${e}</g>
    <g class="pulse-layer"></g>
    ${Ae("internet", tw(...wh) + Pe(wh[0] - 2, 524, ...ye.internet, "start", "center-top"))}
    ${Ae("client", fh(240, 446) + Pe(73, 494, ...ye.client, "start", "right-top") + vw)}
    ${Ae("dns", to(...gh) + Pe(654, 160, ...ye.dns, "end", "right-bottom"))}
    ${Ae("web", Li(...aw) + Pe(773, 106, ...ye.web))}
    ${Ae("root", to(...rw) + Pe(925, 228, ...ye.root))}
    ${Ae("tld", to(...iw) + Pe(970, 360, ...ye.tld))}
    ${Ae("auth", to(...lw) + Pe(925, 505, ...ye.auth))}
    ${Ae("mx", Li(...cw) + Pe(968, 286, ...ye.mx))}
    ${Ae("relay", to(...gh) + Pe(654, 160, ...ye.relay, "end", "right-bottom"))}
    ${Ae("app", Li(...dw) + Pe(1046, 316, ...ye.app, "start", "left-top"))}
    ${Ae("lan", to(...hw) + Pe(288, 192, ...ye.lan, "end", "right-bottom"))}
    ${Ae("isp", eo(...pw, { antenna: !1 }) + Pe(562, 517, ...ye.isp, "start", "left-top"))}
    ${Ae("transit", eo(...uw, { antenna: !1 }) + Pe(690, 288, ...ye.transit, "start", "left-bottom"))}
    ${Ae("hosting", eo(...fw, { antenna: !1 }) + Pe(847, 517, ...ye.hosting, "start", "left-top"))}
    ${Ae("switch", Zy(...yw) + Pe(214, 300, ...ye.switch, "end", "right-bottom"))}
    ${Ae("bng", eo(...ww, { antenna: !1 }) + Pe(667, 549, ...ye.bng, "start", "left-top"))}
    ${Ae("cam", Jy(...gw) + Pe(282, 186, ...ye.cam, "end", "right-bottom"))}
    ${Ae("stb", ew(...Sw) + Pe(272, 170, ...ye.stb, "end", "right-bottom"))}
    ${Ae("peer", `<g transform="translate(${2 * Sh[0]} 0) scale(-1 1)">${fh(...Sh)}</g>` + Pe(1095, 525, ...ye.peer, "start", "left-top"))}
    <!-- drawn after the devices beside them, so their labels stay on top when labels grow on small panels -->
    ${Ae("router", eo(440, 339) + Pe(407, 426, ...ye.router, "start", "left-top"))}
    ${Ae("remote", eo(...mw) + Pe(1050, 330, ...ye.remote, "start", "left-top"))}
    <g class="packet-layer"></g>
    <g class="note-layer"></g>
  </svg>`;
}
;
let _s = { draw: 620, quick: 320, stagger: 160, note: 700 };
let Mr = 1;
let fo = !1;
let Ko = new Set;
function ur(e) { e.playbackRate = Mr, fo && e.playState === "running" && e.pause(), !fo && e.playState === "paused" && e.play(); }
;
let wn = { get speed() { return Mr; }, get paused() { return fo; }, setSpeed(e) { Mr = e, Ko.forEach(ur); }, pause() { fo = !0, Ko.forEach(ur); }, resume() { fo = !1, Ko.forEach(ur); }, track(e) { Ko.add(e), ur(e); const t = () => Ko.delete(e); return e.addEventListener("finish", t), e.addEventListener("cancel", t), e; } };
function nt(e, t, s = () => { }) { return new Promise(n => { let o = null, a = 0; const r = i => { if (t.cancelled)
    return n(); o !== null && !fo && (a += (i - o) * Mr), o = i; const c = typeof e == "function" ? e() : e, d = c > 0 ? Math.max(0, Math.min(1, a / c)) : 1; s(d), d < 1 ? requestAnimationFrame(r) : n(); }; requestAnimationFrame(r); }); }
;
let Se = (e, t) => nt(e, t);
let NS = "http://www.w3.org/2000/svg";
let tp = 0.21;
let DS = 140;
let OS = 55;
let Gi = 1100;
let gr = 14;
let MS = 470;
let sp = ["client"];
let np = [10, 20, 30];
let qS = 1500;
let HS = 700;
let FS = 1.8;
let US = [140, 58];
let op = [60, 334];
let KS = /[\u1100-\u115f\u2e80-\u303e\u3041-\u33ff\u3400-\u4dbf\u4e00-\u9fff\ua960-\ua97f\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]/;
let Wi = e => [...e].reduce((t, s) => t + (KS.test(s) ? 2 : BS.test(s) ? 0 : 1), 0);
let BS = /[\u200e\u200f\u2066-\u2069]/;
let _S = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;
let Vi = (e, t, s = 0) => Math.max(t, e.getComputedTextLength() + s);
let GS = e => e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2;
let Sr = e => 1 + 2.2 * (e - 1) ** 3 + 1.2 * (e - 1) ** 2;
let ap = e => 1 - (1 - e) ** 3;
let _o = e => e * e * e;
function He(e, t, s) { const n = document.createElementNS(NS, e); for (const [o, a] of Object.entries(t))
    n.setAttribute(o, a); return s?.appendChild(n), n; }
;
let Tr = ([e, t, s, n], o) => ({ x: e + (s - e) * o, y: t + (n - t) * o });
let rp = ([e, t, s, n]) => Math.hypot(s - e, n - t);
function WS(e) { const t = Object.fromEntries([...e.querySelectorAll(".lane")].map(f => [f.dataset.lane, f])), s = Object.fromEntries([...e.querySelectorAll(".node")].map(f => [f.dataset.node, f])), n = e.querySelector(".packet-layer"), o = e.querySelector(".pulse-layer"), a = e.querySelector(".note-layer"), r = e.querySelector(".url-bar"), i = r.querySelector(".url-box"), c = r.querySelector(".url-text"), d = r.querySelector(".url-caret"), p = r.querySelector(".url-check"), u = [...e.querySelectorAll("[data-node=client] .screen-content > *")], y = new Set, T = new Set; let m = Object.keys(s), w = null, k = !0, A = !1, N = "full", L = e.getAttribute("viewBox").split(" ").map(Number); const Q = [...e.querySelectorAll(".node-label")], ne = e.querySelector(".url-holder"); let be = 1, O = 1; function Z(f) { if (f.removeAttribute("transform"), f.querySelector(".label-plate")?.remove(), be === 1)
    return; const g = f.getBBox(); f.prepend(He("rect", { class: "label-plate", x: (g.x - 4).toFixed(1), y: (g.y - 1).toFixed(1), width: (g.width + 8).toFixed(1), height: (g.height + 2).toFixed(1), rx: 3 })); const [b, C] = f.dataset.origin.split("-"), I = b === "left" ? g.x : b === "right" ? g.x + g.width : g.x + g.width / 2, E = C === "top" ? g.y : g.y + g.height; f.setAttribute("transform", `translate(${I.toFixed(1)} ${E.toFixed(1)}) scale(${be.toFixed(3)}) translate(${(-I).toFixed(1)} ${(-E).toFixed(1)})`); } function v() { const f = e.getBoundingClientRect().width, g = f ? Math.min(FS, Math.max(1, HS / f)) : 1; if (Math.abs(g - be) < 0.01)
    return; be = g, O = 1 + (g - 1) * 0.6, e.classList.toggle("is-scaled", g > 1), Q.forEach(Z); const [b, C] = US; ne.setAttribute("transform", `translate(${op[0] + b} ${op[1] + C}) scale(${O.toFixed(3)}) translate(${-b} ${-C})`); } function Ue(f) { const g = f.getBBox(), b = f.transform?.baseVal.consolidate()?.matrix; if (!b)
    return g; const [C, I] = [b.a * g.x + b.e, b.a * (g.x + g.width) + b.e], [E, F] = [b.d * g.y + b.f, b.d * (g.y + g.height) + b.f]; return { x: Math.min(C, I), y: Math.min(E, F), width: Math.abs(I - C), height: Math.abs(F - E) }; } function De(f, g) { if (g)
    return s[f].getBBox(); const b = [...s[f].children].filter(E => !E.classList.contains("url-holder")).map(Ue), C = Math.min(...b.map(E => E.x)), I = Math.min(...b.map(E => E.y)); return { x: C, y: I, width: Math.max(...b.map(E => E.x + E.width)) - C, height: Math.max(...b.map(E => E.y + E.height)) - I }; } function Ke(f) { N = f, r.classList.toggle("is-away", !sp.includes(f)); } let B = 0; const J = e.closest(".simulation")?.querySelector(".view-switch"); function lt(f) { const b = Th[f].filter(U => m.includes(U)).map(U => De(U, sp.includes(f))), C = Math.min(...b.map(U => U.x)) - gr, I = Math.min(...b.map(U => U.y)) - gr, E = Math.max(...b.map(U => U.x + U.width)) + gr - C, F = Math.max(...b.map(U => U.y + U.height)) + gr - I, le = e.getBoundingClientRect(), { width: me, height: ve } = le, Ie = U => { const xt = Math.max(ve - B - U, ve / 2), oe = Math.min(me / E, xt / F, me / MS); return { s: oe, x: C + E / 2 - me / oe / 2, y: I + F / 2 - (U + xt / 2) / oe }; }; let Y = Ie(0); const Qe = J?.offsetParent ? J.getBoundingClientRect() : null; if (Qe) {
    const U = { left: Qe.left - le.left - 4, right: Qe.right - le.left + 4, top: Qe.top - le.top - 4, bottom: Qe.bottom - le.top + 4 }, xt = oe => (oe.x - Y.x) * Y.s < U.right && (oe.x + oe.width - Y.x) * Y.s > U.left && (oe.y - Y.y) * Y.s < U.bottom && (oe.y + oe.height - Y.y) * Y.s > U.top;
    b.some(xt) && (Y = Ie(U.bottom + 4));
} return [Y.x, Y.y, me / Y.s, ve / Y.s]; } function $(f) { L = f, e.setAttribute("viewBox", f.map(g => g.toFixed(2)).join(" ")); } let D = { cancelled: !1 }; async function ue(f, g, b) { D.cancelled = !0; const C = D = { cancelled: !1 }, I = L; await nt(g, { get cancelled() { return b.cancelled || C.cancelled; } }, E => { const F = GS(E); $(I.map((le, me) => le + (f[me] - le) * F)); }); } function H(f, g) { return Ke(f), ue(lt(f), Gi, g); } function Le() { D.cancelled = !0, v(), $(lt(N)); } new ResizeObserver(Le).observe(e); function Be(f, g) { const b = s[f]; g ? y.add(f) : y.delete(f), b.style.opacity = g ? 1 : 0, b.removeAttribute("transform"); } async function At(f, g, { delay: b = 0, ring: C = !0 } = {}) { const I = s[f]; y.add(f), I.style.opacity = 0, b && await Se(b, g), await nt(650, g, E => { I.setAttribute("transform", `translate(0 ${(-46 * (1 - Sr(E))).toFixed(2)})`), I.style.opacity = Math.min(1, E * 2.4); }), !g.cancelled && (I.removeAttribute("transform"), C && Jr(f, "navy", g)); } async function ko(f, g, b = 0) { const C = s[f]; y.delete(f), C.style.opacity = 1, b && await Se(b, g), await nt(380, g, I => { C.setAttribute("transform", `translate(0 ${(-30 * _o(I)).toFixed(2)})`), C.style.opacity = 1 - I; }), !g.cancelled && (C.removeAttribute("transform"), C.style.opacity = 0); } function Et(f, g) { const b = s[f]; nt(340, g, C => { C < 1 ? b.setAttribute("transform", `translate(0 ${(-5 * Math.sin(Math.PI * C)).toFixed(2)})`) : b.removeAttribute("transform"); }); } function js(f, g) { const [b, C] = aa[f], I = Tr(aa[f], g); t[f].setAttribute("d", `M${b},${C} L${I.x.toFixed(1)},${I.y.toFixed(1)}`), t[f].style.visibility = g > 0.01 ? "" : "hidden"; } async function pc(f, g, b, C = 0) { js(f, g ? 0 : 1), C && await Se(C, b), await nt(g ? 520 : 300, b, I => js(f, g ? ap(I) : 1 - _o(I))); } function Po(f, g = 0) { for (const b of Object.keys(t)) {
    const [C, I] = b.split(">"), E = y.has(C) && y.has(I) && (!w || w.has(`${C}-${I}`) || w.has(`${I}-${C}`)), F = E !== T.has(b);
    E ? T.add(b) : T.delete(b), f ? F && pc(b, E, f, g) : js(b, E ? 1 : 0);
} } function Aa(f) { k = f, u.forEach(g => { g.style.opacity = f ? 1 : 0, g.style.strokeDasharray = g.tagName === "polyline" ? 1 : "", g.style.strokeDashoffset = g.tagName === "polyline" ? f ? 0 : 1 : ""; }); } async function Xr(f, g, b = 0) { Aa(!f), k = f, b && await Se(b, g); const C = f ? u : [...u].reverse(); for (const I of C) {
    if (g.cancelled)
        return;
    const E = I.tagName === "polyline";
    I.style.opacity = 1, await nt(f ? 240 : 110, g, F => { const le = f ? ap(F) : 1 - F; E ? I.style.strokeDashoffset = 1 - le : I.style.opacity = le; }), f || (I.style.opacity = 0);
} } async function P0(f, g, b) { const C = H(g, b); await Se(Gi * 0.45, b); for (const [I, E] of f.entries()) {
    if (b.cancelled)
        return;
    const F = At(E, b);
    I === f.length - 1 ? await F : await Se(200, b);
} b.cancelled || (Po(b), await C, await Se(300, b)); } async function A0({ nodes: f, frame: g }, b) { Ao(ei); const C = Object.keys(s).filter(I => y.has(I) && !f.includes(I)); C.forEach(I => y.delete(I)), Po(b), Xr(!1, b), C.forEach((I, E) => ko(I, b, 120 + E * 70)), await Se(250, b), await H(g, b), await Se(250, b); } async function E0({ at: f, text: g, tone: b = "navy" }, C) { const { x: I, y: E, side: F } = Tw[f] ?? { x: Ii[f][0], y: Ii[f][1], side: "top" }, le = S(g), me = He("g", { transform: `translate(${I} ${E}) scale(${O.toFixed(3)})` }, a), ve = He("g", { class: `note ${b}` }, me), Ie = He("text", { class: "note-text", "dominant-baseline": "central" }, ve); Ie.textContent = le; const Y = Vi(Ie, Wi(le) * 7.4, 3) + 30, [Qe, U] = F === "left" ? [-Y - 9, -13] : [-Y / 2, -38], xt = F === "left" ? `M${Qe},${U} h${Y} v8 l8,5 l-8,5 v8 h${-Y} z` : `M${Qe},${U} h${Y} v26 h${-Y / 2 + 7} l-7,8 l-7,-8 h${-Y / 2 + 7} z`; Ie.setAttribute("x", Qe + 23), Ie.setAttribute("y", U + 13), ve.insertBefore(He("circle", { class: "note-dot", cx: Qe + 13, cy: U + 13, r: 3.5 }), Ie), ve.insertBefore(He("path", { class: "note-box", d: xt }), ve.firstChild), Et(f, C), await nt(320, C, oe => ve.setAttribute("transform", `scale(${Sr(oe).toFixed(3)})`)), await Se(qS, C), await nt(200, C, oe => { ve.setAttribute("transform", `scale(${(1 - _o(oe) * 0.3).toFixed(3)})`), ve.style.opacity = 1 - oe; }), me.remove(); } function Zr(f, g) { const b = t[f]; b.classList.toggle("is-active", !!g), b.style.stroke = g ? gs[g] : "", b.setAttribute("marker-end", `url(#head-${g || "idle"})`); } const An = {}; function x0(f, g) { An[f] = (An[f] ?? 0) + 1, Zr(f, g); } function uc(f) { An[f] = Math.max(0, (An[f] ?? 0) - 1), An[f] || Zr(f); } async function Jr(f, g, b) { const [C, I] = Ii[f], E = He("circle", { cx: C, cy: I, fill: "none", stroke: gs[g], "stroke-width": 2 }, o); await nt(700, b, F => { E.setAttribute("r", 14 + F * 46), E.setAttribute("opacity", 0.6 * (1 - F)); }), E.remove(); } function C0(f, g, b = [], C = !1) { const I = S(g), E = b.map(te => S(te)), F = np.map((te, Ze) => He("circle", { r: 3.6 - Ze, fill: gs[f], opacity: 0.45 - Ze * 0.12 }, n)), le = He("g", { class: "packet" }, n); He("circle", { r: 13, fill: gs[f], opacity: 0.18 }, le), He("circle", { r: 6, fill: gs[f], stroke: "var(--panel)", "stroke-width": 2 }, le); const me = 15, ve = C ? 14 : 0, Ie = E.length ? E.length * me + 9 : 0, Y = He("g", { class: `packet-tag ${f}`, transform: `translate(0 -16) scale(${O.toFixed(3)})` }, le), Qe = E.map((te, Ze) => { const zt = He("text", { y: -Ie + 6 + Ze * me, "dominant-baseline": "hanging", class: "packet-field" }, Y); return zt.textContent = te, zt; }), U = He("text", { "text-anchor": "middle", "dominant-baseline": "central", x: ve / 2, y: -Ie - 10.5, class: "packet-label" }, Y); U.textContent = I; const xt = Vi(U, Wi(I) * 7.6), oe = Math.max(xt + 16 + ve, ...Qe.map((te, Ze) => Vi(te, Wi(E[Ze]) * 6.2) + 16)); if (Qe.forEach((te, Ze) => { const zt = _S.test(E[Ze]); te.setAttribute("x", zt ? oe / 2 - 8 : -oe / 2 + 8), zt && te.setAttribute("text-anchor", "end"); }), Y.insertBefore(He("rect", { x: -oe / 2, y: -Ie - 22, width: oe, height: 22, rx: 3, fill: gs[f] }), U), Ie && Y.insertBefore(He("rect", { x: -oe / 2, y: -Ie - 4, width: oe, height: Ie + 4, rx: 3, class: "packet-body", stroke: gs[f] }), Y.firstChild), C) {
    const te = -xt / 2 - 4;
    He("path", { class: "packet-lock", d: `M${te - 6},${-Ie - 10} v-2.4 a3,3 0 0 1 6,0 v2.4 M${te - 7.5},${-Ie - 10} h9 v6.5 h-9 z` }, Y);
} return { g: le, trail: F }; } const Ea = (f, g, b = 1) => f.setAttribute("transform", `translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) scale(${b.toFixed(3)})`); async function fc({ from: f, to: g, color: b, label: C, payload: I, locked: E, lost: F, quick: le }, me) { const ve = nw[`${f}>${g}`], Ie = le ? tp * 2.4 : tp, Y = F ? ve.findIndex(te => te.includes("internet")) : -1, Qe = ve.filter((te, Ze) => Y < 0 || Ze <= Y); Qe.forEach(te => x0(te, b)); const U = C0(b, C, I, E), xt = Tr(aa[ve[0]], 0); await nt(le ? 140 : 220, me, te => Ea(U.g, xt, Sr(te))); let oe = xt; for (const [te, Ze] of ve.entries()) {
    if (me.cancelled)
        return;
    const zt = aa[Ze], si = te === Y ? 0.55 : 1;
    if (await nt(rp(zt) * si / Ie, me, gc => { oe = Tr(zt, gc * si), Ea(U.g, oe), U.trail.forEach((Sc, N0) => { const Tc = Tr(zt, Math.max(0, gc * si - np[N0] / rp(zt))); Sc.setAttribute("cx", Tc.x), Sc.setAttribute("cy", Tc.y); }); }), me.cancelled)
        return;
    if (te === Y)
        return L0(U, oe, Qe, me);
    Et(Ze.split(">")[1], me), te < ve.length - 1 && await Se(le ? 40 : DS, me);
} Jr(g, b, me), await nt(180, me, te => { Ea(U.g, oe, 1 - _o(te)), U.trail.forEach(Ze => Ze.setAttribute("opacity", 0.3 * (1 - te))); }), U.g.remove(), U.trail.forEach(te => te.remove()), ve.forEach(uc), await Se(150, me); } async function $0({ packets: f, spacing: g = 480 }, b) { const C = []; for (const [I, E] of f.entries()) {
    if (b.cancelled)
        return;
    C.push(fc(E, b)), I < f.length - 1 && await Se(g, b);
} await Promise.all(C); } async function L0(f, g, b, C) { const I = He("path", { class: "drop-cross", d: "M-6,-6 L6,6 M6,-6 L-6,6", transform: `translate(${g.x} ${g.y})` }, n); await nt(520, C, E => { Ea(f.g, { x: g.x, y: g.y + 26 * _o(E) }, 1 - 0.4 * E), f.g.style.opacity = 1 - E, f.trail.forEach(F => F.setAttribute("opacity", 0.3 * (1 - E))), I.setAttribute("transform", `translate(${g.x} ${g.y}) scale(${Sr(Math.min(1, E * 2)).toFixed(3)})`); }), f.g.remove(), f.trail.forEach(E => E.remove()), b.forEach(uc), await Se(500, C), await nt(250, C, E => I.style.opacity = 1 - E), I.remove(); } let ei = {}, ti = {}; function Ao(f) { ti = f; for (const [g, b] of Object.entries(s)) {
    const C = (f[g] ?? ye[g]).map(F => S(F)), I = [b.querySelector(".node-name"), b.querySelector(".node-ip")], E = b.querySelector(".node-label");
    I.forEach((F, le) => { !F || F.textContent === C[le] || (F.textContent = C[le], Z(E), y.has(g) && b.style.opacity !== "0" && F.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 })); });
} } const mc = ({ at: f, label: g }) => Ao({ ...ti, [f]: g }); function yc(f, g) { r.classList.toggle("is-secure", !!g), c.textContent = f; const b = c.getComputedTextLength(); i.setAttribute("width", (b + 58).toFixed(1)), p.setAttribute("transform", `translate(${(b + 38).toFixed(1)} 0)`); } async function I0(f, g, b) { yc(f, g), c.textContent = "", d.setAttribute("x", 29), r.classList.add("is-visible", "is-typing"), await Se(400, b); for (let C = 1; C <= f.length; C++) {
    if (b.cancelled)
        return;
    c.textContent = f.slice(0, C), d.setAttribute("x", 30 + c.getComputedTextLength()), await Se(OS, b);
} b.cancelled || (r.classList.remove("is-typing"), Et("client", b), await Se(500, b)); } async function R0(f) { await Se(200, f), await Xr(!0, f), !f.cancelled && (r.classList.add("is-loaded"), Jr("client", "green", f), await Se(500, f)); } function wc() { r.classList.remove("is-visible", "is-typing", "is-loaded"), c.textContent = ""; } return Object.keys(t).forEach(f => js(f, 0)), { run(f, g) { return f.type === "packet" ? fc(f, g) : f.type === "stream" ? $0(f, g) : f.type === "type-url" ? I0(f.text, f.secure, g) : f.type === "focus" ? A0(f, g) : f.type === "show" ? P0(f.nodes, f.frame, g) : f.type === "camera" ? H(f.frame, g) : f.type === "render" ? R0(g) : f.type === "note" ? E0(f, g) : f.type === "label" ? (mc(f), Se(400, g)) : Promise.resolve(); }, retext() { Ao(ti); }, setInset(f) { f !== B && (B = f, Le()); }, overview(f, g = {}, b = null) { m = f, w = b && new Set(b), ei = g, Ao(g), Object.keys(s).forEach(C => Be(C, m.includes(C))), Po(), wc(), Aa(!0), Ke("full"), Le(); }, apply(f) { f.type === "focus" && (Ao(ei), Object.keys(s).forEach(g => Be(g, f.nodes.includes(g))), Po(), wc(), Aa(!1), Ke(f.frame), Le()), f.type === "type-url" && (yc(f.text, f.secure), r.classList.add("is-visible")), f.type === "show" && (f.nodes.forEach(g => Be(g, !0)), Po()), (f.type === "show" || f.type === "camera") && (Ke(f.frame), Le()), f.type === "render" && (Aa(!0), r.classList.add("is-loaded")), f.type === "label" && mc(f); }, snapshot() { return { view: L, visible: new Set(y), lanes: new Set(T), page: k, fresh: !A }; }, morph(f, g) { A = !0, e.classList.remove("is-booting"); const b = Th.full.filter(E => y.has(E) && !f.visible.has(E)), C = [...f.visible].filter(E => !y.has(E)); if (!f.fresh) {
        const E = L;
        $(f.view), ue(E, Gi * 0.8, g);
    } C.forEach((E, F) => ko(E, g, F * 60)), b.forEach((E, F) => At(E, g, { delay: (f.fresh ? 150 : 250) + F * 110, ring: !1 })); const I = b.length ? 500 + b.length * 110 : 0; for (const E of Object.keys(t)) {
        const F = T.has(E);
        F !== f.lanes.has(E) && pc(E, F, g, F ? I : 0);
    } k !== f.page && Xr(k, g, k ? I + 200 : 0); }, clear() { for (const f of [...n.children, ...a.children])
        f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).onfinish = () => f.remove(); o.replaceChildren(), Object.keys(t).forEach(f => { An[f] = 0, Zr(f); }); } }; }
;
let VS = { network: { event: 450, step: 1100, quick: 120 }, sequence: { event: 260, step: 650, quick: 80 } };
function YS(e) { return e.type === "packet" ? e.quick ? _s.quick : _s.draw : e.type === "stream" ? (e.packets.length - 1) * _s.stagger + _s.draw : e.type === "note" ? _s.note : 0; }
;
function jS(e, t, s, { mode: n = "network" } = {}) { const o = [{ type: "focus", ...e.start, step: 0 }, ...e.steps.flatMap((O, Z) => O.events.map(v => ({ ...v, step: Z })))], a = e.steps.map((O, Z) => o.findLastIndex(v => v.step === Z)); let r = 0, i = -1, c = !1, d = { cancelled: !1 }, p = null, u = n; function y() { const O = r >= o.length && i === -1, Z = r > 0 || i !== -1, v = i !== -1 ? i : r - 1, Ue = v >= 0 ? o[v].step : 0, De = B => B.type === "packet" || B.type === "stream", Ke = v >= 0 && De(o[v]) ? v : -1; return { playing: c, running: i !== -1, started: Z, done: O, activeStep: Ue, event: v >= 0 ? o[v] : null, steps: e.steps.map((B, J) => J === Ue && Z && !O ? "active" : a[J] < r ? "done" : "todo"), packets: o.flatMap((B, J) => { if (!De(B))
        return []; const lt = J === Ke ? "current" : J < r ? "past" : "future"; return B.type === "stream" ? B.packets.map(() => lt) : [lt]; }), labels: Object.fromEntries(o.slice(0, v + 1).flatMap(B => B.type === "label" ? [[B.at, B.label]] : [])), notes: o.flatMap((B, J) => B.type === "note" ? [J < r || J === i ? "past" : "future"] : []) }; } let T = !1, m = !1; function w() { T || (T = !0, queueMicrotask(() => { T = !1, m || s(y()); })); } function k() { const O = t.snapshot(); r === 0 ? t.overview(e.nodes, e.labels, e.links) : o.slice(0, r).forEach(Z => t.apply(Z)), t.morph(O, d); } function A(O) { const Z = o[O + 1], v = VS[u]; return Z.step !== o[O].step ? v.step : Z.quick && o[O].quick ? v.quick : v.event; } async function N() { if (i !== -1)
    return; if (r >= o.length) {
    c = !1, w();
    return;
} const O = r, Z = d; if (i = O, w(), u === "sequence" ? (t.apply(o[O]), await Se(YS(o[O]), Z)) : await t.run(o[O], Z), Z !== d || (Z.finish && (d = { cancelled: !1 }, t.clear(), t.apply(o[O])), i = -1, r = O + 1, r >= o.length && (c = !1), w(), !c))
    return; const v = p = { cancelled: !1 }; await Se(() => A(O), v), p === v && (p = null), !v.cancelled && c && N(); } function L() { d.cancelled = !0, d = { cancelled: !1 }, p && (p.cancelled = !0), p = null, i = -1, t.clear(), wn.resume(); } function Q() { L(), c = !1, r = 0, k(), w(); } function ne() { r >= o.length && i === -1 && Q(), c = !0, wn.resume(), w(), i === -1 && !p && N(); } function be() { c = !1, wn.pause(), w(); } return { seekPacket(index) { L(); c = false; const rows = o.filter(x => x.type === "packet"); r = index < 0 ? 0 : o.indexOf(rows[index]) + 1; k(); w(); }, reset: Q, dispose() { L(), c = !1, m = !0; }, toggle: () => c ? be() : ne(), pause: be, play: ne, step() { c = !1, p && (p.cancelled = !0), p = null, wn.resume(), w(), i === -1 && N(); }, setMode(O) { O !== u && (u = O, O === "sequence" && i !== -1 && (d.finish = !0, d.cancelled = !0)); }, jump(O) { L(), r = o.findIndex(Z => Z.step === O), k(), ne(); } }; }
;
ao = { strings: { "is here": "\u5728\u8FD9\u91CC", "with a challenge": "\u9644\u5E26\u8D28\u8BE2", "again, with a hash": "\u518D\u6765\u4E00\u6B21\uFF0C\u9644\u4E0A\u54C8\u5E0C", "registered": "\u5DF2\u767B\u8BB0", "call bob@example.net": "\u547C\u53EB bob@example.net", "SDP: G.711 audio": "SDP\uFF1AG.711 \u97F3\u9891", "passed on to Bob": "\u8F6C\u53D1\u7ED9 Bob", "voice via the server": "\u8BED\u97F3\u7ECF\u8FC7\u670D\u52A1\u5668", "Bob\u2019s phone rings": "Bob \u7684\u7535\u8BDD\u54CD\u4E86", "to Alice": "\u53D1\u7ED9 Alice", "Bob answers": "Bob \u63A5\u542C", "answered": "\u5DF2\u63A5\u542C", "VOICE": "\u8BED\u97F3", "20 ms of Alice": "Alice \u7684 20 ms", "20 ms of Bob": "Bob \u7684 20 ms", "Bob hangs up": "Bob \u6302\u65AD", "Internet Phone Calls": "\u7F51\u7EDC\u7535\u8BDD", "SIP sets up phone calls over the internet: office desk phones, phone apps and the providers behind them. A phone signs in with its provider\u2019s SIP server. To call someone it sends an INVITE; the other phone rings and answers, and the two agree on how to send the voice, which then flows as RTP. The messages are plain text, a lot like HTTP.": "SIP \u8D1F\u8D23\u5728\u4E92\u8054\u7F51\u4E0A\u5EFA\u7ACB\u7535\u8BDD\u901A\u8BDD\uFF1A\u529E\u516C\u684C\u4E0A\u7684\u7535\u8BDD\u3001\u7535\u8BDD\u5E94\u7528\uFF0C\u4EE5\u53CA\u5B83\u4EEC\u80CC\u540E\u7684\u8FD0\u8425\u5546\u3002\u7535\u8BDD\u5148\u767B\u5F55\u8FD0\u8425\u5546\u7684 SIP \u670D\u52A1\u5668\u3002\u8981\u6253\u7ED9\u522B\u4EBA\u65F6\uFF0C\u5B83\u53D1\u9001 INVITE\uFF1B\u5BF9\u65B9\u7535\u8BDD\u54CD\u94C3\u5E76\u63A5\u542C\uFF0C\u53CC\u65B9\u5546\u5B9A\u5982\u4F55\u53D1\u9001\u8BED\u97F3\uFF0C\u4E4B\u540E\u8BED\u97F3\u4EE5 RTP \u4F20\u8F93\u3002\u6D88\u606F\u662F\u7EAF\u6587\u672C\uFF0C\u548C HTTP \u5F88\u50CF\u3002", "Layer": "\u5C42", "Application (Layer 7)": "\u5E94\u7528\u5C42\uFF08\u7B2C 7 \u5C42\uFF09", "Port": "\u7AEF\u53E3", "UDP or TCP 5060": "UDP \u6216 TCP 5060", "Call setup": "\u5EFA\u7ACB\u901A\u8BDD", "Voice": "\u8BED\u97F3", "RTP, described by SDP": "RTP\uFF0C\u7531 SDP \u63CF\u8FF0", "Codec here": "\u8FD9\u91CC\u7684\u7F16\u89E3\u7801\u5668", "Defined In": "\u5B9A\u4E49\u4E8E", "Sign In": "\u767B\u8BB0", "The phone tells the server where it is": "\u7535\u8BDD\u544A\u8BC9\u670D\u52A1\u5668\u81EA\u5DF1\u5728\u54EA", "Alice\u2019s phone, an app on her laptop, registers with her provider\u2019s SIP server: alice@example.net can be reached here. The server answers 401 with a challenge, so the phone asks again with a hash made from the challenge and its password. 200 OK: registered for an hour.": "Alice \u7684\u7535\u8BDD\uFF08\u5979\u7B14\u8BB0\u672C\u7535\u8111\u4E0A\u7684\u4E00\u4E2A\u5E94\u7528\uFF09\u5411\u8FD0\u8425\u5546\u7684 SIP \u670D\u52A1\u5668\u767B\u8BB0\uFF1Aalice@example.net \u5728\u8FD9\u91CC\u3002\u670D\u52A1\u5668\u56DE\u590D 401 \u5E76\u9644\u4E0A\u8D28\u8BE2\uFF0C\u4E8E\u662F\u7535\u8BDD\u7528\u8D28\u8BE2\u548C\u5BC6\u7801\u7B97\u51FA\u7684\u54C8\u5E0C\u518D\u8BF7\u6C42\u4E00\u6B21\u3002200 OK\uFF1A\u767B\u8BB0\u6709\u6548\u4E00\u5C0F\u65F6\u3002", "Login": "\u767B\u5F55", "A hash, not the password": "\u662F\u54C8\u5E0C\uFF0C\u4E0D\u662F\u5BC6\u7801", "Good for": "\u6709\u6548\u671F", "3600 s, then again": "3600 s\uFF0C\u7136\u540E\u91CD\u65B0\u767B\u8BB0", "Call Bob": "\u547C\u53EB Bob", "An INVITE, passed on by the server": "\u7531\u670D\u52A1\u5668\u8F6C\u53D1\u7684 INVITE", "Alice calls bob@example.net. Her INVITE carries SDP: G.711 audio, sent to her phone. The server answers 100 Trying, finds where Bob\u2019s phone registered and passes the INVITE on, with its own Via and Record-Route and its own address in the SDP: the voice will go through it.": "Alice \u62E8\u6253 bob@example.net\u3002\u5979\u7684 INVITE \u5E26\u7740 SDP\uFF1AG.711 \u97F3\u9891\uFF0C\u53D1\u5230\u5979\u7684\u7535\u8BDD\u3002\u670D\u52A1\u5668\u56DE\u590D 100 Trying\uFF0C\u67E5\u5230 Bob \u7684\u7535\u8BDD\u5728\u54EA\u767B\u8BB0\uFF0C\u7136\u540E\u8F6C\u53D1 INVITE\uFF0C\u52A0\u4E0A\u81EA\u5DF1\u7684 Via \u548C Record-Route\uFF0C\u5E76\u5728 SDP \u4E2D\u6362\u6210\u81EA\u5DF1\u7684\u5730\u5740\uFF1A\u8BED\u97F3\u5C06\u7ECF\u8FC7\u670D\u52A1\u5668\u3002", "Offer (SDP)": "\u63D0\u8BAE (SDP)", "G.711, port 49170": "G.711\uFF0C\u7AEF\u53E3 49170", "Stops Alice resending": "\u8BA9 Alice \u4E0D\u518D\u91CD\u53D1", "Ringing": "\u54CD\u94C3", "The answer retraces the route": "\u56DE\u5E94\u6CBF\u539F\u8DEF\u8FD4\u56DE", "Bob\u2019s phone starts ringing and says so: 180 Ringing. Responses follow the Via headers back the way the request came, so it goes to the server, which removes its own Via and passes it on to Alice. Her phone plays the ringing tone.": "Bob \u7684\u7535\u8BDD\u5F00\u59CB\u54CD\u94C3\u5E76\u544A\u77E5\u5BF9\u65B9\uFF1A180 Ringing\u3002\u54CD\u5E94\u6CBF\u7740 Via \u5934\u90E8\u6309\u8BF7\u6C42\u6765\u7684\u8DEF\u7EBF\u8FD4\u56DE\uFF0C\u6240\u4EE5\u5148\u5230\u670D\u52A1\u5668\uFF0C\u670D\u52A1\u5668\u53BB\u6389\u81EA\u5DF1\u7684 Via \u540E\u8F6C\u7ED9 Alice\u3002\u5979\u7684\u7535\u8BDD\u64AD\u653E\u56DE\u94C3\u97F3\u3002", "Response": "\u54CD\u5E94", "Route back": "\u8FD4\u56DE\u8DEF\u7EBF", "The Via headers, in reverse": "Via \u5934\u90E8\uFF0C\u5012\u5E8F", "Alice hears": "Alice \u542C\u5230", "The ringing tone": "\u56DE\u94C3\u97F3", "Answered": "\u5DF2\u63A5\u542C", "200 OK, then ACK": "200 OK\uFF0C\u7136\u540E ACK", "Bob picks up. His 200 OK carries his SDP answer: G.711, sent to his phone. The server swaps in its own address again before passing it to Alice. Her phone confirms with an ACK, which the server passes to Bob. The call is set up.": "Bob \u63A5\u8D77\u7535\u8BDD\u3002\u4ED6\u7684 200 OK \u5E26\u7740 SDP \u5E94\u7B54\uFF1AG.711\uFF0C\u53D1\u5230\u4ED6\u7684\u7535\u8BDD\u3002\u670D\u52A1\u5668\u5728\u8F6C\u7ED9 Alice \u4E4B\u524D\u518D\u6B21\u6362\u6210\u81EA\u5DF1\u7684\u5730\u5740\u3002Alice \u7684\u7535\u8BDD\u7528 ACK \u786E\u8BA4\uFF0C\u670D\u52A1\u5668\u628A\u5B83\u8F6C\u7ED9 Bob\u3002\u901A\u8BDD\u5EFA\u7ACB\u4E86\u3002", "Answer (SDP)": "\u5E94\u7B54 (SDP)", "G.711, port 49172": "G.711\uFF0C\u7AEF\u53E3 49172", "Confirmed by": "\u786E\u8BA4\u65B9\u5F0F", "Voice goes to": "\u8BED\u97F3\u53D1\u5F80", "The server, ports 40000, 40002": "\u670D\u52A1\u5668\uFF0C\u7AEF\u53E3 40000\u300140002", "Talking": "\u901A\u8BDD\u4E2D", "Voice flows as RTP": "\u8BED\u97F3\u4EE5 RTP \u4F20\u8F93", "Now the voice: every 20 ms each phone sends an RTP packet with 160 bytes of G.711 sound, a sequence number and a timestamp, over UDP. They go to the server, which passes them on to the other phone. SIP stays quiet while they talk.": "\u73B0\u5728\u662F\u8BED\u97F3\uFF1A\u6BCF\u90E8\u7535\u8BDD\u6BCF 20 ms \u901A\u8FC7 UDP \u53D1\u9001\u4E00\u4E2A RTP \u5305\uFF0C\u91CC\u9762\u6709 160 \u5B57\u8282\u7684 G.711 \u58F0\u97F3\u3001\u4E00\u4E2A\u5E8F\u5217\u53F7\u548C\u4E00\u4E2A\u65F6\u95F4\u6233\u3002\u6570\u636E\u5305\u5148\u5230\u670D\u52A1\u5668\uFF0C\u518D\u7531\u670D\u52A1\u5668\u8F6C\u7ED9\u53E6\u4E00\u90E8\u7535\u8BDD\u3002\u901A\u8BDD\u671F\u95F4 SIP \u4E00\u8A00\u4E0D\u53D1\u3002", "Every": "\u95F4\u9694", "20 ms, 160 bytes of sound": "20 ms\uFF0C160 \u5B57\u8282\u58F0\u97F3", "Carried by": "\u627F\u8F7D\u65B9\u5F0F", "RTP over UDP": "\u57FA\u4E8E UDP \u7684 RTP", "SIP meanwhile": "\u8FD9\u671F\u95F4\u7684 SIP", "Nothing to say": "\u65E0\u8BDD\u53EF\u8BF4", "Hang Up": "\u6302\u65AD", "BYE, and 200 OK": "BYE\uFF0C\u7136\u540E 200 OK", "Bob hangs up: his phone sends BYE, routed through the server as the Record-Route asked, and Alice\u2019s phone answers 200 OK. Both stop sending voice. The call took four kinds of request; the voice itself was never part of SIP.": "Bob \u6302\u65AD\uFF1A\u4ED6\u7684\u7535\u8BDD\u53D1\u9001 BYE\uFF0C\u6309 Record-Route \u7684\u8981\u6C42\u7ECF\u8FC7\u670D\u52A1\u5668\uFF0CAlice \u7684\u7535\u8BDD\u56DE\u590D 200 OK\u3002\u53CC\u65B9\u90FD\u505C\u6B62\u53D1\u9001\u8BED\u97F3\u3002\u8FD9\u901A\u7535\u8BDD\u7528\u4E86\u56DB\u79CD\u8BF7\u6C42\uFF1B\u8BED\u97F3\u672C\u8EAB\u4ECE\u6765\u4E0D\u5C5E\u4E8E SIP\u3002", "Request": "\u8BF7\u6C42", "Answer": "\u56DE\u7B54", "Then": "\u4E4B\u540E", "No more RTP": "RTP \u505C\u6B62", "Call ended": "\u901A\u8BDD\u7ED3\u675F", "Signed in, rang, talked, hung up": "\u767B\u8BB0\u3001\u54CD\u94C3\u3001\u901A\u8BDD\u3001\u6302\u65AD", "Alice\u2019s phone signed in with a password it never sent, invited Bob\u2019s phone through the SIP server, heard it ring, and talked over RTP until Bob hung up with a BYE. SIP only set the call up and took it down; the voice travelled as packets of its own. Press REPLAY to watch it again.": "Alice \u7684\u7535\u8BDD\u7528\u4E00\u4E2A\u4ECE\u672A\u53D1\u9001\u8FC7\u7684\u5BC6\u7801\u5B8C\u6210\u767B\u8BB0\uFF0C\u901A\u8FC7 SIP \u670D\u52A1\u5668\u547C\u53EB Bob \u7684\u7535\u8BDD\uFF0C\u542C\u5230\u5B83\u54CD\u94C3\uFF0C\u7136\u540E\u901A\u8FC7 RTP \u901A\u8BDD\uFF0C\u76F4\u5230 Bob \u7528 BYE \u6302\u65AD\u3002SIP \u53EA\u8D1F\u8D23\u5EFA\u7ACB\u548C\u7ED3\u675F\u901A\u8BDD\uFF1B\u8BED\u97F3\u7531\u5B83\u81EA\u5DF1\u7684\u6570\u636E\u5305\u4F20\u9001\u3002\u6309\u201C\u91CD\u64AD\u201D\u53EF\u4EE5\u518D\u770B\u4E00\u904D\u3002", "Requests": "\u8BF7\u6C42", "50 packets a second each way": "\u6BCF\u4E2A\u65B9\u5411\u6BCF\u79D2 50 \u4E2A\u5305", "Through": "\u7ECF\u7531", "The provider\u2019s server": "\u8FD0\u8425\u5546\u7684\u670D\u52A1\u5668", "Encrypted": "\u52A0\u5BC6", "No (SIPS and SRTP add it)": "\u65E0\uFF08SIPS \u548C SRTP \u624D\u52A0\u5BC6\uFF09", "SIP Server": "SIP \u670D\u52A1\u5668", "Bob\u2019s Router": "Bob \u7684\u8DEF\u7531\u5668", "Internet": "\u4E92\u8054\u7F51", "Client": "\u5BA2\u6237\u7AEF", "Router": "\u8DEF\u7531\u5668", "DNS Resolver": "DNS \u89E3\u6790\u5668", "Web Server": "Web \u670D\u52A1\u5668", "Root Server": "\u6839\u670D\u52A1\u5668", ".com TLD Server": ".com \u9876\u7EA7\u57DF\u670D\u52A1\u5668", "Authoritative Server": "\u6743\u5A01\u670D\u52A1\u5668", "Mail Server": "\u90AE\u4EF6\u670D\u52A1\u5668", "Proxy": "\u4EE3\u7406", "App Server": "\u5E94\u7528\u670D\u52A1\u5668", "File Server": "\u6587\u4EF6\u670D\u52A1\u5668", "ISP Router": "ISP \u8DEF\u7531\u5668", "Transit Router": "\u4E2D\u8F6C\u8DEF\u7531\u5668", "Hosting Router": "\u6258\u7BA1\u65B9\u8DEF\u7531\u5668", "Their Router": "\u5BF9\u65B9\u7684\u8DEF\u7531\u5668", "Their Laptop": "\u5BF9\u65B9\u7684\u7B14\u8BB0\u672C\u7535\u8111", "Switch": "\u4EA4\u6362\u673A", "8 ports": "8 \u4E2A\u7AEF\u53E3", "Access Server": "\u63A5\u5165\u670D\u52A1\u5668", "IP Camera": "IP \u6444\u50CF\u5934", "TV Box": "\u7535\u89C6\u76D2" }, patterns: [] };
export { xm as lesson, kw as network, WS as renderer, jS as player, wn as clock };
