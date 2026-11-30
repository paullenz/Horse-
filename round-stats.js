(() => {
  const api = 'https://horse-game-stats.opal-rat-2323.chatgpt.site/rounds';
  const playerKey = 'horse-anonymous-player';
  const pendingKey = 'horse-pending-rounds';
  let sending = false;

  function readPending() {
    return JSON.parse(localStorage.getItem(pendingKey) || '[]');
  }

  async function sendPending() {
    if (sending) return;
    sending = true;
    try {
      for (const round of readPending()) {
        const response = await fetch(api, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(round),
          keepalive: true
        });
        if (!response.ok) break;
        localStorage.setItem(pendingKey, JSON.stringify(readPending().filter(item => item.id !== round.id)));
      }
    } catch {
      // A later round or page load can retry delivery.
    } finally {
      sending = false;
    }
  }

  window.recordHorseRound = (time, solved) => {
    try {
      let player = localStorage.getItem(playerKey);
      if (!player) {
        player = crypto.randomUUID();
        localStorage.setItem(playerKey, player);
      }
      const round = {id: crypto.randomUUID(), player, elapsedMs: Math.round(time * 1000), solved};
      const pending = readPending();
      pending.push(round);
      localStorage.setItem(pendingKey, JSON.stringify(pending));
      void sendPending();
    } catch {
      // A blocked storage or network request must not interrupt the game.
    }
  };

  void sendPending();
  window.addEventListener('online', sendPending);
})();
