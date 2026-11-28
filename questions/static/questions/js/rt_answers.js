(function () {
    const container = document.getElementById('answers-list');
    if (!container) return;

    const wsUrl = container.dataset.wsUrl;
    const token = container.dataset.token;
    const channel = container.dataset.channel;
    const currentPage = Number(container.dataset.page || 1);
    const questionId = container.dataset.questionId;
    const isAuthenticated = container.dataset.isAuthenticated === 'true';
    const isQuestionAuthor = container.dataset.isQuestionAuthor === 'true';
    const defaultAvatar = container.dataset.defaultAvatar;
    const loginUrl = container.dataset.loginUrl;

    if (!wsUrl || !token || !channel) return;

    const centrifuge = new Centrifuge(wsUrl, { token: token });

    centrifuge.on('error', (ctx) => {
        console.error('Centrifugo connection error:', ctx);
    });

    const sub = centrifuge.newSubscription(channel);

    sub.on('error', (ctx) => {
        console.error('Centrifugo subscription error:', ctx);
    });

    sub.on('publication', (ctx) => {
        const data = ctx.data;

        if (currentPage > 1) {
            alert(`Появился новый ответ от ${data.author}`);
            return;
        }

        if (document.getElementById(`answer-${data.id}`)) return;

        const placeholder = document.getElementById('no-answers-placeholder');
        if (placeholder) {
            placeholder.remove();
        }

        const card = createAnswerCard(data);
        container.prepend(card);
    });

    sub.subscribe();
    centrifuge.connect();

    function createVoteButton(type, url, boxId, label) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'vote-btn';
        btn.dataset.voteUrl = url;
        btn.dataset.voteBoxId = boxId;
        btn.dataset.voteType = type;
        btn.textContent = label;
        return btn;
    }

    function createAnswerCard(data) {
        const boxId = `answer-${data.id}`;

        const article = document.createElement('article');
        article.className = 'question';
        article.id = boxId;

        const left = document.createElement('div');
        left.className = 'question-left';

        const img = document.createElement('img');
        img.className = 'question-img';
        img.alt = 'avatar';
        img.src = data.avatar_url || defaultAvatar;
        left.appendChild(img);

        const counterBox = document.createElement('div');
        counterBox.className = 'counter-box';
        counterBox.dataset.voteBox = boxId;

        if (isAuthenticated) {
            counterBox.appendChild(createVoteButton('like', data.like_url, boxId, '▲'));
        }

        const counter = document.createElement('span');
        counter.className = 'counter';
        counter.dataset.ratingCounter = boxId;
        counter.textContent = String(data.rating ?? 0);
        counterBox.appendChild(counter);

        if (isAuthenticated) {
            counterBox.appendChild(createVoteButton('dislike', data.dislike_url, boxId, '▼'));
        } else {
            const loginLink = document.createElement('a');
            loginLink.href = loginUrl;
            loginLink.className = 'field-hint';
            loginLink.textContent = 'Войдите чтобы голосовать';
            counterBox.appendChild(loginLink);
        }

        left.appendChild(counterBox);

        const right = document.createElement('div');
        right.className = 'question-right';

        const text = document.createElement('p');
        text.className = 'question-text full-text';
        text.textContent = data.content;
        right.appendChild(text);

        const meta = document.createElement('div');
        meta.className = 'question-meta';

        const time = document.createElement('div');
        time.className = 'time';
        time.textContent = `Date: ${data.created}`;
        meta.appendChild(time);

        const badge = document.createElement('span');
        badge.className = 'meta-correct-badge';
        badge.dataset.correctBadge = String(data.id);
        badge.hidden = true;
        badge.textContent = '[Correct]';
        meta.appendChild(badge);

        if (isQuestionAuthor) {
            const correctBtn = document.createElement('button');
            correctBtn.type = 'button';
            correctBtn.className = 'meta-correct-btn';
            correctBtn.dataset.questionId = questionId;
            correctBtn.dataset.correctAnswerId = String(data.id);
            correctBtn.dataset.url = data.mark_correct_url;
            correctBtn.textContent = 'Mark correct';
            meta.appendChild(correctBtn);
        }

        right.appendChild(meta);

        article.appendChild(left);
        article.appendChild(right);
        return article;
    }
})();