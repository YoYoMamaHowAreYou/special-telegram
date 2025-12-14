document.addEventListener('DOMContentLoaded', () => {const login = document.getElementById("loginBtn");
const nameInput = document.getElementById("usernameInput");
const chat = document.getElementById("chatScreen");
const loginScr = document.getElementById("loginScreen");
const messages = document.getElementById("messages");
const form = document.getElementById("messageForm");
const input = document.getElementById("messageInput");
const polls = document.getElementById("polls");
const bottles = document.getElementById("bottles");

let ws;

login.onclick = () => {
  const u = nameInput.value.trim();
  if (!u) return;
  loginScr.classList.add("hidden");
  chat.classList.remove("hidden");

  ws = new WebSocket(`wss://low-tide.lowtide.workers.dev/ws?user=${encodeURIComponent(u)}`);

  ws.onmessage = e => {
    const d = JSON.parse(e.data);

    if (d.type === "history")
      d.history.forEach(m => addMsg(m.user, m.text));

    if (d.type === "message")
      addMsg(d.user, d.text);

    if (d.type === "system")
      sysMsg(d.text);

    if (d.type === "polls")
      renderPolls(d.polls);

    if (d.type === "bottles")
      renderBottles(d.bottles);
  };
};

form.onsubmit = e => {
  e.preventDefault();
  if (!input.value) return;
  ws.send(JSON.stringify({ type: "message", text: input.value }));
  input.value = "";
};

function addMsg(u, t) {
  const d = document.createElement("div");
  d.className = "message";
  d.innerHTML = `<b>${u}</b>: ${t}`;
  messages.appendChild(d);
  messages.scrollTop = messages.scrollHeight;
}

function sysMsg(t) {
  const d = document.createElement("div");
  d.className = "system";
  d.textContent = t;
  messages.appendChild(d);
}

function renderPolls(ps) {
  polls.innerHTML = "<h3>Polls</h3>";
  ps.forEach(p => {
    const d = document.createElement("div");
    d.className = "poll";
    d.innerHTML = `<strong>${p.q}</strong>`;
    p.opts.forEach((o, i) => {
      const b = document.createElement("button");
      b.textContent = `${o.t} (${o.v})`;
      b.onclick = () => ws.send(JSON.stringify({ type: "vote", pid: p.id, oid: i }));
      d.appendChild(b);
    });
    polls.appendChild(d);
  });
}

function renderBottles(bs) {
  bottles.innerHTML = "<h3>Bottles</h3>";
  bs.forEach(b => {
    const d = document.createElement("div");
    d.className = "bottle";
    d.textContent = b.text;
    bottles.appendChild(d);
  });
}

// UI actions
document.getElementById("newPollBtn").onclick = () => {
  const q = prompt("Poll question?");
  const opts = prompt("Options (comma separated)").split(",");
  ws.send(JSON.stringify({ type: "newPoll", q, opts }));
};

document.getElementById("newBottleBtn").onclick = () => {
  const t = prompt("Message in a bottle:");
  ws.send(JSON.stringify({ type: "bottle", text: t }));
};
});