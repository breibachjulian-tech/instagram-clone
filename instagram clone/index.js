const posts = [
    {
        name: "Vincent van Gogh",
        username: "vincey1853",
        location: "Zundert, Netherlands",
        avatar: "images/avatar-vangogh.jpg",
        post: "images/post-vangogh.jpg",
        caption: "just took a few mushrooms lol",
        likes: 21,
        comments: [
            { username: "gus1819", avatar: "images/avatar-courbet.jpg", text: "iconic as always vincent", time: "1h" },
            { username: "jd1735", avatar: "images/avatar-ducreux.jpg", text: "bro you good?? 👀", time: "45m" }
        ],
        timestamp: "2 HOURS AGO"
    },
    {
        name: "Gustave Courbet",
        username: "gus1819",
        location: "Ornans, France",
        avatar: "images/avatar-courbet.jpg",
        post: "images/post-courbet.jpg",
        caption: "i'm feelin a bit stressed tbh",
        likes: 4,
        comments: [
            { username: "vincey1853", avatar: "images/avatar-vangogh.jpg", text: "same honestly", time: "30m" }
        ],
        timestamp: "5 HOURS AGO"
    },
    {
        name: "Joseph Ducreux",
        username: "jd1735",
        location: "Paris, France",
        avatar: "images/avatar-ducreux.jpg",
        post: "images/post-ducreux.jpg",
        caption: "gm friends! which coin are YOU stacking up today?? post below and WAGMI!",
        likes: 152,
        comments: [
            { username: "vincey1853", avatar: "images/avatar-vangogh.jpg", text: "WAGMI king", time: "3h" },
            { username: "gus1819", avatar: "images/avatar-courbet.jpg", text: "this painting really said crypto bro era", time: "2h" },
            { username: "jd1735", avatar: "images/avatar-ducreux.jpg", text: "appreciate the love fam", time: "1h" }
        ],
        timestamp: "1 DAY AGO"
    }
];

const state = {
    liked: {},
    saved: {},
    likeCount: {},
    comments: {},
    commentLikes: {}
};

posts.forEach((p, i) => {
    state.likeCount[i] = p.likes;
    state.comments[i] = [...p.comments];
    state.commentLikes[i] = {};
});

let currentPostIndex = null;

function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
}

function formatLikes(n) {
    if (n === 1) return "1 like";
    return n.toLocaleString() + " likes";
}

function buildPost(post, index) {
    const card = document.createElement("div");
    card.className = "post-card";
    card.dataset.index = index;

    const header = document.createElement("div");
    header.className = "post-header";
    header.innerHTML = `
        <div class="post-avatar-wrap">
            <img src="${post.avatar}" alt="${post.username}">
        </div>
        <div class="post-user-info">
            <span class="post-username">${post.username}</span>
            <span class="post-location">${post.location}</span>
        </div>
        <button class="post-more"><i class="fas fa-ellipsis-h"></i></button>
    `;

    const imageWrap = document.createElement("div");
    imageWrap.className = "post-image-wrap";
    const img = document.createElement("img");
    img.src = post.post;
    img.alt = post.username;
    img.loading = "lazy";
    const heartPop = document.createElement("div");
    heartPop.className = "heart-pop";
    heartPop.innerHTML = '<i class="fas fa-heart"></i>';
    imageWrap.appendChild(img);
    imageWrap.appendChild(heartPop);

    let clickTimer = null;
    let lastTap = 0;

    imageWrap.addEventListener("click", () => {
        if (clickTimer) {
            clearTimeout(clickTimer);
            clickTimer = null;
            triggerLike(index, card);
        } else {
            clickTimer = setTimeout(() => {
                clickTimer = null;
                openModal(index);
            }, 280);
        }
    });

    imageWrap.addEventListener("touchend", (e) => {
        const now = Date.now();
        if (now - lastTap < 350) {
            e.preventDefault();
            if (clickTimer) { clearTimeout(clickTimer); clickTimer = null; }
            triggerLike(index, card);
        }
        lastTap = now;
    });

    const actions = document.createElement("div");
    actions.className = "post-actions";
    actions.innerHTML = `
        <button class="action-btn like-btn" data-index="${index}">
            <i class="far fa-heart"></i>
        </button>
        <button class="action-btn comment-btn" data-index="${index}">
            <i class="far fa-comment"></i>
        </button>
        <button class="action-btn share-btn" data-index="${index}">
            <i class="far fa-paper-plane"></i>
        </button>
        <button class="action-btn save-btn ml-auto" data-index="${index}">
            <i class="far fa-bookmark"></i>
        </button>
    `;

    const likesEl = document.createElement("div");
    likesEl.className = "post-likes";
    likesEl.id = `likes-${index}`;
    likesEl.textContent = formatLikes(state.likeCount[index]);

    const caption = document.createElement("div");
    caption.className = "post-caption";
    caption.innerHTML = `<strong>${post.username}</strong>${post.caption}`;

    const commentsSection = document.createElement("div");
    commentsSection.className = "post-comments-section";
    commentsSection.id = `comments-section-${index}`;

    const commentsLink = document.createElement("span");
    commentsLink.className = "post-comments-link";
    commentsLink.id = `comments-link-${index}`;

    const timestamp = document.createElement("div");
    timestamp.className = "post-timestamp";
    timestamp.textContent = post.timestamp;

    const addComment = document.createElement("div");
    addComment.className = "post-add-comment";
    addComment.innerHTML = `
        <input type="text" placeholder="Add a comment..." id="comment-input-${index}">
        <button class="post-btn" id="comment-btn-${index}">Post</button>
    `;

    card.appendChild(header);
    card.appendChild(imageWrap);
    card.appendChild(actions);
    card.appendChild(likesEl);
    card.appendChild(caption);
    card.appendChild(commentsLink);
    card.appendChild(commentsSection);
    card.appendChild(timestamp);
    card.appendChild(addComment);

    return card;
}

function renderComments(index) {
    const section = document.getElementById(`comments-section-${index}`);
    const link = document.getElementById(`comments-link-${index}`);
    const comments = state.comments[index];

    if (!section) return;
    section.innerHTML = "";

    if (comments.length > 2) {
        link.textContent = `View all ${comments.length} comments`;
        link.style.display = "block";
        link.onclick = () => openModal(index);
    } else {
        link.style.display = "none";
        link.onclick = null;
    }

    const visible = comments.length > 2 ? comments.slice(-2) : comments;
    visible.forEach((c, ci) => {
        const realIndex = comments.length > 2 ? comments.length - 2 + ci : ci;
        const row = document.createElement("div");
        row.className = "post-comment";
        const likeKey = `${index}-${realIndex}`;
        const isLiked = state.commentLikes[index][realIndex];
        row.innerHTML = `
            <strong>${c.username}</strong>${c.text}
            <button class="comment-like action-btn ${isLiked ? "liked" : ""}" data-post="${index}" data-comment="${realIndex}">
                <i class="${isLiked ? "fas" : "far"} fa-heart"></i>
            </button>
        `;
        section.appendChild(row);
    });
}

function triggerLike(index, card) {
    if (!state.liked[index]) {
        state.liked[index] = true;
        state.likeCount[index]++;
        const likeBtn = card.querySelector(".like-btn");
        likeBtn.classList.add("liked");
        likeBtn.innerHTML = '<i class="fas fa-heart"></i>';
        document.getElementById(`likes-${index}`).textContent = formatLikes(state.likeCount[index]);
    }
    const heartPop = card.querySelector(".heart-pop");
    heartPop.classList.remove("show");
    void heartPop.offsetWidth;
    heartPop.classList.add("show");
}

function toggleLike(index, card) {
    if (state.liked[index]) {
        state.liked[index] = false;
        state.likeCount[index]--;
        const btn = card.querySelector(".like-btn");
        btn.classList.remove("liked");
        btn.innerHTML = '<i class="far fa-heart"></i>';
    } else {
        state.liked[index] = true;
        state.likeCount[index]++;
        const btn = card.querySelector(".like-btn");
        btn.classList.add("liked");
        btn.innerHTML = '<i class="fas fa-heart"></i>';
        btn.classList.remove("like-animation");
        void btn.offsetWidth;
        btn.classList.add("like-animation");
    }
    document.getElementById(`likes-${index}`).textContent = formatLikes(state.likeCount[index]);
}

function toggleSave(index, card) {
    const btn = card.querySelector(".save-btn");
    if (state.saved[index]) {
        state.saved[index] = false;
        btn.classList.remove("saved");
        btn.innerHTML = '<i class="far fa-bookmark"></i>';
        showToast("Removed from saved");
    } else {
        state.saved[index] = true;
        btn.classList.add("saved");
        btn.innerHTML = '<i class="fas fa-bookmark"></i>';
        showToast("Saved");
    }
}

function addComment(index, text) {
    if (!text.trim()) return;
    state.comments[index].push({ username: "julianbreibach", avatar: "images/user-avatar.png", text: text.trim(), time: "just now" });
    renderComments(index);
    updateModalComments(index);
}

function openModal(index) {
    currentPostIndex = index;
    const post = posts[index];
    document.getElementById("modal-img").src = post.post;
    document.getElementById("modal-avatar").src = post.avatar;
    document.getElementById("modal-username").textContent = post.username;
    document.getElementById("modal-location").textContent = post.location;

    const likesCount = document.querySelector(".modal-likes-count");
    const captionEl = document.querySelector(".modal-caption");
    const timestampEl = document.querySelector(".modal-timestamp");
    likesCount.textContent = formatLikes(state.likeCount[index]);
    captionEl.innerHTML = `<strong>${post.username}</strong> ${post.caption}`;
    timestampEl.textContent = post.timestamp;

    const likeBtn = document.querySelector(".modal-like-btn");
    if (state.liked[index]) {
        likeBtn.classList.add("liked");
        likeBtn.innerHTML = '<i class="fas fa-heart"></i>';
    } else {
        likeBtn.classList.remove("liked");
        likeBtn.innerHTML = '<i class="far fa-heart"></i>';
    }

    const saveBtn = document.querySelector(".modal-save-btn");
    if (state.saved[index]) {
        saveBtn.innerHTML = '<i class="fas fa-bookmark"></i>';
    } else {
        saveBtn.innerHTML = '<i class="far fa-bookmark"></i>';
    }

    updateModalComments(index);
    document.getElementById("modal-overlay").classList.add("open");
    document.body.style.overflow = "hidden";
}

function updateModalComments(index) {
    if (currentPostIndex !== index) return;
    const post = posts[index];
    const container = document.getElementById("modal-comments");
    container.innerHTML = "";

    const captionRow = document.createElement("div");
    captionRow.className = "modal-comment-item";
    captionRow.innerHTML = `
        <img src="${post.avatar}" alt="">
        <div class="modal-comment-body">
            <strong>${post.username}</strong>${post.caption}
            <span class="modal-comment-time">${post.timestamp}</span>
        </div>
    `;
    container.appendChild(captionRow);

    state.comments[index].forEach((c) => {
        const row = document.createElement("div");
        row.className = "modal-comment-item";
        row.innerHTML = `
            <img src="${c.avatar}" alt="">
            <div class="modal-comment-body">
                <strong>${c.username}</strong>${c.text}
                <span class="modal-comment-time">${c.time}</span>
            </div>
        `;
        container.appendChild(row);
    });

    container.scrollTop = container.scrollHeight;
}

function closeModal() {
    document.getElementById("modal-overlay").classList.remove("open");
    document.body.style.overflow = "";
    currentPostIndex = null;
}

function openShare(index) {
    const modal = document.getElementById("share-modal");
    const linkInput = document.getElementById("share-link-input");
    linkInput.value = `https://www.instagram.com/p/demo${index}/`;

    const sendBtns = modal.querySelectorAll(".share-send-btn");
    sendBtns.forEach(btn => {
        btn.textContent = "Send";
        btn.classList.remove("sent");
        btn.onclick = () => {
            btn.textContent = "Sent";
            btn.classList.add("sent");
            showToast("Sent");
        };
    });

    document.getElementById("copy-link-btn").onclick = () => {
        navigator.clipboard.writeText(linkInput.value).catch(() => {});
        showToast("Link copied");
    };

    modal.classList.add("open");
    document.body.style.overflow = "hidden";
}

function closeShare() {
    document.getElementById("share-modal").classList.remove("open");
    document.body.style.overflow = "";
}

function renderSuggestions() {
    const list = document.getElementById("suggestion-list");
    posts.forEach((p, i) => {
        const item = document.createElement("div");
        item.className = "suggestion-item";
        item.innerHTML = `
            <img src="${p.avatar}" class="suggestion-avatar" alt="${p.username}">
            <div class="suggestion-info">
                <span class="suggestion-username">${p.username}</span>
                <span class="suggestion-sub">Suggested for you</span>
            </div>
            <button class="follow-btn" data-index="${i}">Follow</button>
        `;
        list.appendChild(item);
    });
}

function init() {
    const feed = document.getElementById("posts-feed");
    posts.forEach((p, i) => {
        const card = buildPost(p, i);
        feed.appendChild(card);
        renderComments(i);
    });

    renderSuggestions();

    feed.addEventListener("click", (e) => {
        const likeBtn = e.target.closest(".like-btn");
        const saveBtn = e.target.closest(".save-btn");
        const shareBtn = e.target.closest(".share-btn");
        const commentLikeBtn = e.target.closest(".comment-like");
        const commentBtn = e.target.closest("#comment-btn-" + [...Array(posts.length).keys()].find(i => e.target.closest(`#comment-btn-${i}`)));
        const postBtn = e.target.closest('[id^="comment-btn-"]');
        const imgEl = e.target.closest(".post-image-wrap img");

        if (likeBtn) {
            const index = parseInt(likeBtn.dataset.index);
            const card = likeBtn.closest(".post-card");
            toggleLike(index, card);
        }

        if (saveBtn) {
            const index = parseInt(saveBtn.dataset.index);
            const card = saveBtn.closest(".post-card");
            toggleSave(index, card);
        }

        if (shareBtn) {
            const index = parseInt(shareBtn.dataset.index);
            openShare(index);
        }

        if (commentLikeBtn) {
            const pi = parseInt(commentLikeBtn.dataset.post);
            const ci = parseInt(commentLikeBtn.dataset.comment);
            state.commentLikes[pi][ci] = !state.commentLikes[pi][ci];
            renderComments(pi);
        }

        if (postBtn && postBtn.id.startsWith("comment-btn-")) {
            const index = parseInt(postBtn.id.replace("comment-btn-", ""));
            const input = document.getElementById(`comment-input-${index}`);
            if (input && input.value.trim()) {
                addComment(index, input.value);
                input.value = "";
                postBtn.classList.remove("active");
            }
        }
    });

    feed.addEventListener("input", (e) => {
        if (e.target.id && e.target.id.startsWith("comment-input-")) {
            const index = e.target.id.replace("comment-input-", "");
            const btn = document.getElementById(`comment-btn-${index}`);
            if (btn) {
                btn.classList.toggle("active", e.target.value.trim().length > 0);
            }
        }
    });

    feed.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && e.target.id && e.target.id.startsWith("comment-input-")) {
            const index = parseInt(e.target.id.replace("comment-input-", ""));
            if (e.target.value.trim()) {
                addComment(index, e.target.value);
                e.target.value = "";
                const btn = document.getElementById(`comment-btn-${index}`);
                if (btn) btn.classList.remove("active");
            }
        }
    });

    document.getElementById("modal-close").addEventListener("click", closeModal);
    document.getElementById("modal-overlay").addEventListener("click", (e) => {
        if (e.target === document.getElementById("modal-overlay")) closeModal();
    });

    document.querySelector(".modal-like-btn").addEventListener("click", () => {
        if (currentPostIndex === null) return;
        const card = document.querySelector(`.post-card[data-index="${currentPostIndex}"]`);
        toggleLike(currentPostIndex, card);
        const isLiked = state.liked[currentPostIndex];
        const btn = document.querySelector(".modal-like-btn");
        btn.classList.toggle("liked", isLiked);
        btn.innerHTML = isLiked ? '<i class="fas fa-heart"></i>' : '<i class="far fa-heart"></i>';
        document.querySelector(".modal-likes-count").textContent = formatLikes(state.likeCount[currentPostIndex]);
    });

    document.querySelector(".modal-save-btn").addEventListener("click", () => {
        if (currentPostIndex === null) return;
        const card = document.querySelector(`.post-card[data-index="${currentPostIndex}"]`);
        toggleSave(currentPostIndex, card);
        const isSaved = state.saved[currentPostIndex];
        document.querySelector(".modal-save-btn").innerHTML = isSaved ? '<i class="fas fa-bookmark"></i>' : '<i class="far fa-bookmark"></i>';
    });

    document.querySelector(".modal-right .action-btn:nth-child(3)").addEventListener("click", () => {
        if (currentPostIndex !== null) openShare(currentPostIndex);
    });

    document.getElementById("modal-post-btn").addEventListener("click", () => {
        const input = document.getElementById("modal-comment-field");
        if (currentPostIndex !== null && input.value.trim()) {
            addComment(currentPostIndex, input.value);
            input.value = "";
        }
    });

    document.getElementById("modal-comment-field").addEventListener("keydown", (e) => {
        if (e.key === "Enter" && currentPostIndex !== null && e.target.value.trim()) {
            addComment(currentPostIndex, e.target.value);
            e.target.value = "";
        }
    });

    document.getElementById("share-close").addEventListener("click", closeShare);
    document.getElementById("share-modal").addEventListener("click", (e) => {
        if (e.target === document.getElementById("share-modal")) closeShare();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeModal();
            closeShare();
        }
    });

    document.getElementById("suggestion-list").addEventListener("click", (e) => {
        const btn = e.target.closest(".follow-btn");
        if (!btn) return;
        if (btn.classList.contains("following")) {
            btn.classList.remove("following");
            btn.textContent = "Follow";
        } else {
            btn.classList.add("following");
            btn.textContent = "Following";
            showToast("Following " + posts[btn.dataset.index].username);
        }
    });
}

document.addEventListener("DOMContentLoaded", init);
