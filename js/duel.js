export function setupDuel(i18n, game) {
    const el = id => document.getElementById('duel' + id);
    const dialog = el(''), hud = el('-hud'), info = el('-info'), code = el('-code');
    const options = el('-options'), close = el('-close');
    const state = {active:false, ready:false, get modal() { return dialog.open; }};
    let session;
    const levelButton = document.getElementById('btn-pause-level-book');

    // Send completion immediately, independently of the progress polling interval.
    state.complete = () => {
        const room = session;
        if (!room || room.finished || !state.ready) return;
        room.finished = true;
        request('sync', room).then(data => {
            if (session === room && data.result) stop(data.result);
        }).catch(() => { room.finished = false; });
    };

    async function request(action, room) {
        const response = await fetch('/duel', {
            method:'POST', keepalive: action === 'leave', signal:AbortSignal.timeout(6000),
            headers:{'X-Action':action, 'X-Room':room.code, 'X-Player':room.key || '',
                'X-Score':state.active && state.ready ? game.score() : 0}
        });
        return response.json();
    }

    function stop(result) {
        if (session?.key) request('leave', session).catch(() => {});
        session = null;
        hud.hidden = true;
        if (state.active) {
            state.active = state.ready = false;
            levelButton.disabled = false;
            game.finish(result === 'won');
        }
        if (!result) return dialog.close();
        options.hidden = false;
        close.textContent = i18n.t.bookCloseBtn;
        info.textContent = i18n.t.duel[result];
        if (!dialog.open) dialog.showModal();
    }

    async function poll(room, action) {
        if (session !== room) return;
        let data;
        try {
            data = await request(action, room);
        } catch {
            if (session === room) stop('offline');
            return;
        }
        if (session !== room) {
            if (data.key && !room.key) request('leave', data).catch(() => {});
            return;
        }
        if (data.error || data.result) return stop(data.error || data.result);
        room.key = data.key;
        room.code = data.code;
        const t = i18n.t.duel;
        if (data.wait === null) {
            info.textContent = t.code + ' • ' + data.code + ' — ' + t.waiting;
        } else {
            if (!state.active) {
                dialog.close();
                game.begin(data.stage);
                state.active = true;
                levelButton.disabled = true;
                hud.hidden = false;
            }
            state.ready = data.wait === 0;
            hud.textContent = 'PvP  •  ' + (state.ready ? t.rival + ' ' + data.rival + '%' : Math.ceil(data.wait / 1000));
        }
        setTimeout(() => poll(room, 'sync'), state.active ? 200 : 600);
    }

    function connect(action) {
        if (session) return;
        if (action === 'join' && !/^\d{6}$/.test(code.value.trim())) return stop('invalid');
        options.hidden = true;
        info.textContent = '...';
        session = {code:code.value.trim()};
        poll(session, action);
    }

    document.querySelectorAll('.duel-open').forEach(button => button.onclick = () => {
        const t = i18n.t.duel;
        info.textContent = t.info;
        options.hidden = state.active;
        code.placeholder = t.code;
        el('-create').textContent = t.create;
        el('-join').textContent = t.join;
        close.textContent = state.active ? t.leave : i18n.t.bookCloseBtn;
        dialog.showModal();
    });
    el('-create').onclick = () => connect('create');
    el('-join').onclick = () => connect('join');
    close.onclick = () => stop();
    dialog.oncancel = event => {
        event.preventDefault();
        if (state.active) dialog.close();
        else stop();
    };
    window.addEventListener('pagehide', () => {
        if (session?.key) request('leave', session).catch(() => {});
    });
    return state;
}
