// Inner Orbit Commons offline preview adapter.
// Fictional preview state persists only in this browser's versioned local store. This is not an auth layer or a server;
// the typed policy and disposable SQLite transaction tests live in lib/tests.
(function () {
  'use strict';

  var gate = document.getElementById('forum-gate');
  var app = document.getElementById('forum-app');
  var nonproduction = typeof window !== 'undefined' && window.__IO_NONPRODUCTION_PREVIEW__ === true;

  if (!nonproduction) {
    app.hidden = true;
    gate.hidden = false;
    gate.innerHTML = '<strong>Preview gated to a nonproduction environment.</strong>' +
      'Commons is available only when the local preview server sets ' +
      '<code>window.__IO_NONPRODUCTION_PREVIEW__ === true</code>. This is an environment flag, not a public toggle or URL.';
    return;
  }

  var ownerReview = window.__IO_COMMONS_OWNER_REVIEW__ === true;
  app.hidden = false;
  gate.hidden = true;

  var DAY_MS = 24 * 60 * 60 * 1000;
  var STARTER_MS = 3 * DAY_MS;
  var now = Date.now();
  var mode = 'guest';
  var selectedRoom = 'inner-revelations';
  var selectedThreadId = 'fixture-inner-001';
  var nextLocalId = 1;
  var successfulContributions = [];
  var reports = [];
  var blockedMembers = [];
  var nextReportId = 1;
  var reportReasons = ['spam', 'harassment', 'privacy concern', 'safety concern', 'other'];

  // The preview's one synthetic member is a fixed, ordinary account fixture.
  // There is intentionally no client-editable purchase or membership field.
  var demoMember = {
    name: 'Mira Sol',
    being: 'moonmoth',
    initials: 'MS',
    tier: 'Soulseed',
    color: 'violet',
    createdAt: now - (2 * 60 * 60 * 1000)
  };

  var rooms = [
    { id: 'inner-revelations', name: 'Inner Revelations', summary: 'Reflections and questions for the wider Commons.', access: 'public' },
    { id: 'pisces-pod', name: 'Pisces Pod', summary: 'Imagination, intuition, and gentle perspective.', access: 'public' },
    { id: 'taurus-grove', name: 'Taurus Grove', summary: 'Steadiness, senses, and everyday rituals.', access: 'public' },
    { id: 'seeking-support', name: 'Seeking Support', summary: 'A quieter room for listening and care.', access: 'members-only' }
  ];

  var threads = [
    {
      id: 'fixture-inner-001', roomId: 'inner-revelations', title: 'What helps you notice a small change?',
      body: 'I have been trying to make a little space at the end of the day to notice one thing that shifted. What small practice helps you reflect without turning it into a checklist?',
      intent: 'shared-experiences', createdAt: now - (52 * 60 * 1000),
      author: { name: 'Juniper Vale', being: 'androgynous', initials: 'JV', tier: 'Soulseed', color: 'violet' },
      replies: [
        { id: 'fixture-inner-r1', body: 'I keep a tiny note by the kettle and write one sentence while the water warms.', createdAt: now - (39 * 60 * 1000), author: { name: 'Niko Serein', being: 'feminine', initials: 'NS', tier: 'Astral Bloom', color: 'teal' } },
        { id: 'fixture-inner-r2', body: 'A short walk with no goal has been kinder to me than a formal journal lately.', createdAt: now - (21 * 60 * 1000), author: { name: 'Cass Rowan', being: 'comet-fox', initials: 'CR', tier: 'Starlight Aura', color: 'gold' } }
      ]
    },
    {
      id: 'fixture-pisces-001', roomId: 'pisces-pod', title: 'A gentle reset for busy mornings',
      body: 'I am collecting low-pressure ideas for the first few minutes of a busy morning. Listening is welcome; no perfect routine required.',
      intent: 'listening', createdAt: now - (3 * 60 * 60 * 1000),
      author: { name: 'Niko Serein', being: 'feminine', initials: 'NS', tier: 'Astral Bloom', color: 'teal' },
      replies: [
        { id: 'fixture-pisces-r1', body: 'Opening the curtains and taking three slow breaths is enough on some days.', createdAt: now - (2 * 60 * 60 * 1000), author: { name: 'Juniper Vale', being: 'androgynous', initials: 'JV', tier: 'Soulseed', color: 'violet' } }
      ]
    },
    {
      id: 'fixture-taurus-001', roomId: 'taurus-grove', title: 'What makes a routine feel grounding?',
      body: 'I would love to hear about one ordinary, repeatable thing that makes a day feel more settled. Advice or shared experiences are both welcome.',
      intent: 'advice', createdAt: now - (5 * 60 * 60 * 1000),
      author: { name: 'Cass Rowan', being: 'comet-fox', initials: 'CR', tier: 'Starlight Aura', color: 'gold' },
      replies: []
    },
    {
      id: 'fixture-support-001', roomId: 'seeking-support', title: 'Could use a listening ear',
      body: 'I could use a calm listening ear after a change in routine. I’m not looking for a fix; it would just be good to talk.',
      intent: 'listening', createdAt: now - (76 * 60 * 1000),
      author: { name: 'Avery Moon', being: 'star-tetrahedron', initials: 'AM', tier: 'Soulseed', color: 'violet' },
      replies: [
        { id: 'fixture-support-r1', body: 'I can listen. Thank you for saying what would feel supportive right now.', createdAt: now - (46 * 60 * 1000), author: { name: 'Sol Fern', being: 'masculine', initials: 'SF', tier: 'Astral Bloom', color: 'teal' } }
      ]
    }
  ];

  var demoThreads = JSON.parse(JSON.stringify(threads));
  var STORAGE_KEY = 'io-commons-forum-preview-v1';
  var syntheticNames = ['Mira Sol', 'Juniper Vale', 'Niko Serein', 'Cass Rowan', 'Avery Moon', 'Sol Fern'];
  var validTiers = ['Soulseed', 'Astral Bloom', 'Starlight Aura'];
  var validColors = ['violet', 'indigo', 'rose', 'teal', 'gold', 'amber'];
  var validBeings = ['feminine', 'masculine', 'androgynous', 'star-tetrahedron', 'moonmoth', 'comet-fox'];
  var AVATAR_COLORS = { violet: '#c5a1ff', indigo: '#91c7ff', rose: '#f6afd9', teal: '#4fd1c5', gold: '#f0a868', amber: '#f0a868' };
  var FRAME_ART = {
    'Soulseed': 'commons-frame-soulseed.png',
    'Astral Bloom': 'commons-frame-astral-bloom.png',
    'Starlight Aura': 'commons-frame-starlight-aura.png'
  };

  function isAuthor(value) {
    return !!value && typeof value === 'object' && syntheticNames.indexOf(value.name) >= 0 &&
      typeof value.initials === 'string' && value.initials.length <= 3 &&
      validTiers.indexOf(value.tier) >= 0 && validColors.indexOf(value.color) >= 0 &&
      (value.being === undefined || validBeings.indexOf(value.being) >= 0);
  }

  function isValidStoredThread(value) {
    return !!value && typeof value === 'object' && typeof value.id === 'string' && value.id.length <= 80 &&
      rooms.some(function (room) { return room.id === value.roomId; }) &&
      typeof value.title === 'string' && value.title.length <= 120 && typeof value.body === 'string' && value.body.length <= 4000 &&
      (value.intent === null || ['listening', 'shared-experiences', 'advice'].indexOf(value.intent) >= 0) &&
      Number.isFinite(value.createdAt) && isAuthor(value.author) && Array.isArray(value.replies) && value.replies.length <= 200 &&
      value.replies.every(function (reply) { return reply && typeof reply.id === 'string' && reply.id.length <= 80 &&
        typeof reply.body === 'string' && reply.body.length <= 2000 && Number.isFinite(reply.createdAt) && isAuthor(reply.author); });
  }

  function isValidReport(value) {
    return !!value && typeof value === 'object' && typeof value.id === 'string' && value.id.indexOf('local-report-') === 0 &&
      typeof value.reporter === 'string' && syntheticNames.indexOf(value.reporter) >= 0 &&
      ['thread', 'reply'].indexOf(value.targetType) >= 0 && typeof value.targetId === 'string' && value.targetId.length <= 80 &&
      typeof value.targetLabel === 'string' && value.targetLabel.length <= 140 && syntheticNames.indexOf(value.reportedMember) >= 0 &&
      reportReasons.indexOf(value.reason) >= 0 && ['pending human review', 'reviewed by synthetic moderator'].indexOf(value.status) >= 0 &&
      ['', 'no action', 'follow-up'].indexOf(value.outcome) >= 0;
  }

  function persistState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, threads: threads, reports: reports,
        blockedMembers: blockedMembers, contributions: successfulContributions, demoMemberCreatedAt: demoMember.createdAt,
        nextLocalId: nextLocalId, nextReportId: nextReportId }));
      var label = document.getElementById('persistence-status');
      if (label) label.textContent = 'Saved in this browser.';
    } catch (_) {
      var status = document.getElementById('persistence-status');
      if (status) status.textContent = 'Browser storage is unavailable; changes will not persist.';
    }
  }

  function restoreState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === null) return;
      if (raw.length > 500000) throw new Error('Oversized fictional preview state');
      var saved = JSON.parse(raw);
      if (!saved || saved.version !== 1 || !Array.isArray(saved.threads) || saved.threads.length > 100 ||
          !saved.threads.every(isValidStoredThread) || !Array.isArray(saved.reports) || saved.reports.length > 200 ||
          !saved.reports.every(isValidReport) || !Array.isArray(saved.blockedMembers) ||
          !saved.blockedMembers.every(function (name) { return syntheticNames.indexOf(name) >= 0; }) ||
          !Array.isArray(saved.contributions) || !saved.contributions.every(function (stamp) { return Number.isFinite(stamp); }) ||
          !Number.isFinite(saved.demoMemberCreatedAt) || !Number.isSafeInteger(saved.nextLocalId) || saved.nextLocalId < 1 || !Number.isSafeInteger(saved.nextReportId) || saved.nextReportId < 1) {
        throw new Error('Invalid fictional preview state');
      }
      threads = saved.threads;
      reports = saved.reports;
      blockedMembers = saved.blockedMembers;
      successfulContributions = saved.contributions;
      demoMember.createdAt = saved.demoMemberCreatedAt;
      nextLocalId = saved.nextLocalId;
      nextReportId = saved.nextReportId;
    } catch (_) {
      try { window.localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    }
  }

  function resetToDemo() {
    threads = JSON.parse(JSON.stringify(demoThreads));
    reports = [];
    blockedMembers = [];
    successfulContributions = [];
    demoMember.createdAt = Date.now() - (2 * 60 * 60 * 1000);
    nextLocalId = 1;
    nextReportId = 1;
    selectedRoom = 'inner-revelations';
    selectedThreadId = 'fixture-inner-001';
    mode = 'guest';
    try { window.localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    renderAll();
    var status = document.getElementById('persistence-status');
    if (status) status.textContent = 'Commons reset.';
  }

  restoreState();

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character];
    });
  }

  function accessibleRooms() {
    return rooms.filter(function (room) {
      return room.access === 'public' || mode === 'member';
    });
  }

  function currentQuota(at) {
    var time = typeof at === 'number' ? at : Date.now();
    var expiresAt = demoMember.createdAt + STARTER_MS;
    if (time >= expiresAt) return { kind: 'unlimited', remaining: null, used: null, resetAt: null, expiresAt: expiresAt };
    var cutoff = time - DAY_MS;
    var recent = successfulContributions.filter(function (stamp) { return stamp > cutoff && stamp <= time; }).sort(function (a, b) { return a - b; });
    return {
      kind: 'starter',
      cap: 3,
      used: recent.length,
      remaining: Math.max(0, 3 - recent.length),
      resetAt: recent.length ? recent[0] + DAY_MS : null,
      expiresAt: expiresAt
    };
  }

  function timeLabel(stamp) {
    var minutes = Math.max(0, Math.floor((Date.now() - stamp) / 60000));
    if (minutes < 1) return 'just now';
    if (minutes < 60) return minutes + ' min ago';
    var hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + (hours === 1 ? ' hour ago' : ' hours ago');
    var days = Math.floor(hours / 24);
    return days + (days === 1 ? ' day ago' : ' days ago');
  }

  function avatarHTML(author) {
    var tierClass = author.tier === 'Starlight Aura' ? 'starlight' : (author.tier === 'Astral Bloom' ? 'bloom' : 'soulseed');
    var color = AVATAR_COLORS[author.color];
    if (author.being && validBeings.indexOf(author.being) >= 0 && color) {
      var label = escapeHTML(author.name + ' · ' + author.tier + ' avatar');
      return '<span class="avatar-frame ' + tierClass + '" role="img" aria-label="' + label + '" style="--avatar-color:' + color + '">' +
        (tierClass === 'starlight' ? '<span class="aura-mist" aria-hidden="true"></span>' : '') +
        '<span class="avatar-sky" aria-hidden="true"></span><img class="preview-portrait" data-being="' + author.being + '" data-color="' + escapeHTML(author.color) + '" src="portrait-' +
        author.being + '.webp' + '" alt="" aria-hidden="true"><img class="frame-art" src="' + FRAME_ART[author.tier] + '" alt="" aria-hidden="true"></span>';
    }
    return '<span class="avatar-fallback" aria-hidden="true">' + escapeHTML(author.initials || '?') + '</span>';
  }

  function tierHTML(tier) {
    var className = tier === 'Starlight Aura' ? 'starlight' : (tier === 'Astral Bloom' ? 'bloom' : 'soulseed');
    return '<span class="tier ' + className + '">' + escapeHTML(tier) + '</span>';
  }

  function renderFrameStudy() {
    if (!ownerReview) return;
    var study = document.getElementById('frame-study-list');
    if (!study) return;
    var shared = { name: 'Juniper Vale', being: 'androgynous', initials: 'JV', color: 'violet' };
    study.innerHTML = validTiers.map(function (tier) {
      return '<article class="frame-study-card"><div class="frame-study-portrait">' +
        avatarHTML(Object.assign({}, shared, { tier: tier })) + '</div><h3>' + escapeHTML(tier) +
        '</h3><p>Juniper Vale · Amethyst</p></article>';
    }).join('');
  }

  function intentHTML(intent) {
    if (!intent) return '';
    var label = intent === 'shared-experiences' ? 'Shared experiences' : (intent === 'listening' ? 'Listening' : 'Advice');
    return '<span class="intent">' + escapeHTML(label) + '</span>';
  }

  function visibleThreads() {
    var allowed = accessibleRooms().map(function (room) { return room.id; });
    return threads.filter(function (thread) { return allowed.indexOf(thread.roomId) >= 0 && blockedMembers.indexOf(thread.author.name) < 0; });
  }

  function findVisibleThread(threadId) {
    return visibleThreads().find(function (thread) { return thread.id === threadId; }) || null;
  }

  function renderMode() {
    var title = document.getElementById('identity-title');
    var copy = document.getElementById('identity-copy');
    var guestButton = document.getElementById('guest-mode');
    var memberButton = document.getElementById('member-mode');
    var signedIn = mode === 'member';
    title.textContent = signedIn ? demoMember.name : 'Browse as a guest';
    copy.textContent = signedIn
      ? 'Member view · join a conversation'
      : 'Read public conversations. Switch modes to try posting.';
    var identityAvatar = document.getElementById('identity-avatar');
    if (identityAvatar) identityAvatar.innerHTML = signedIn ? avatarHTML(demoMember) : '<span class="guest-mark" aria-hidden="true">✧</span>';
    guestButton.setAttribute('aria-pressed', String(!signedIn));
    memberButton.setAttribute('aria-pressed', String(signedIn));
    var supportNote = document.getElementById('support-note');
    if (supportNote) supportNote.hidden = signedIn;

    var blockedTools = document.getElementById('blocked-tools');
    blockedTools.hidden = !signedIn || !blockedMembers.length;
    blockedTools.innerHTML = blockedTools.hidden ? '' : '<span>Blocked members</span> ' + blockedMembers.map(function (name) {
      return '<button class="button quiet" type="button" data-unblock-member="' + escapeHTML(name) + '">Unblock ' + escapeHTML(name) + '</button>';
    }).join('');

    var controlsDisabled = !signedIn;
    document.getElementById('thread-room').disabled = controlsDisabled;
    document.getElementById('thread-intent').disabled = controlsDisabled;
    document.getElementById('thread-title').disabled = controlsDisabled;
    document.getElementById('thread-body').disabled = controlsDisabled;
    document.getElementById('thread-submit').disabled = controlsDisabled;
  }

  function renderRooms() {
    var roomList = document.getElementById('room-list');
    var roomSelect = document.getElementById('thread-room');
    var visible = accessibleRooms();
    if (!visible.some(function (room) { return room.id === selectedRoom; })) selectedRoom = 'inner-revelations';

    roomList.innerHTML = visible.map(function (room) {
      var pressed = room.id === selectedRoom;
      var accessLabel = room.access === 'members-only' ? 'Members only' : 'Open room';
      return '<button class="room-button" type="button" data-room="' + escapeHTML(room.id) + '" aria-pressed="' + String(pressed) + '">' +
        '<strong>' + escapeHTML(room.name) + '</strong><small>' + escapeHTML(room.summary) + '</small>' +
        '<span class="room-access">' + accessLabel + '</span></button>';
    }).join('');

    roomSelect.innerHTML = visible.map(function (room) {
      return '<option value="' + escapeHTML(room.id) + '">' + escapeHTML(room.name) + '</option>';
    }).join('');
    if (!visible.some(function (room) { return room.id === selectedRoom; })) {
      selectedRoom = visible.length ? visible[0].id : '';
    }
    roomSelect.value = selectedRoom;
    var currentRoom = visible.find(function (room) { return room.id === selectedRoom; }) || visible[0];
    document.getElementById('room-description').textContent = currentRoom ? currentRoom.summary : '';
  }

  function renderThreads() {
    var list = document.getElementById('thread-list');
    var roomThreads = visibleThreads().filter(function (thread) { return thread.roomId === selectedRoom; });
    if (!roomThreads.some(function (thread) { return thread.id === selectedThreadId; })) {
      selectedThreadId = roomThreads.length ? roomThreads[0].id : null;
    }
    if (roomThreads.length === 0) {
      list.innerHTML = '<p class="empty">No threads yet. Start the conversation.</p>';
      return;
    }
    list.innerHTML = roomThreads.map(function (thread) {
      var selected = thread.id === selectedThreadId;
      var excerpt = thread.body.length > 170 ? thread.body.slice(0, 167) + '…' : thread.body;
      return '<button class="thread-card" type="button" data-thread="' + escapeHTML(thread.id) + '" aria-current="' + String(selected) + '">' +
        avatarHTML(thread.author) + '<span class="thread-summary"><span class="thread-meta"><span class="name">' + escapeHTML(thread.author.name) + '</span>' + tierHTML(thread.author.tier) + '<span>' + timeLabel(thread.createdAt) + '</span>' + intentHTML(thread.intent) + '</span>' +
        '<strong>' + escapeHTML(thread.title) + '</strong><span class="thread-excerpt">' + escapeHTML(excerpt) + '</span>' +
        '<span class="thread-count">' + thread.replies.length + (thread.replies.length === 1 ? ' reply' : ' replies') + '</span></span></button>';
    }).join('');
  }

  function renderDetail() {
    var detail = document.getElementById('thread-detail');
    var thread = selectedThreadId ? findVisibleThread(selectedThreadId) : null;
    if (!thread) {
      detail.innerHTML = '<div class="detail"><h2 id="detail-heading">Choose a thread</h2><p class="empty">Select a conversation from this room to read its replies.</p></div>';
      return;
    }
    var repliesHTML = thread.replies.filter(function (reply) { return blockedMembers.indexOf(reply.author.name) < 0; }).map(function (reply) {
          return '<article class="reply"><div class="reply-byline">' + avatarHTML(reply.author) + '<strong>' + escapeHTML(reply.author.name) + '</strong>' + tierHTML(reply.author.tier) + '<span>' + timeLabel(reply.createdAt) + '</span>' + actionsHTML('reply', reply.id, reply.author.name) + '</div>' +
            '<p>' + escapeHTML(reply.body) + '</p></article>';
        }).join('') || '<p class="empty">No replies yet.</p>';
    var disabled = mode !== 'member' ? ' disabled' : '';
    var guestHint = mode !== 'member' ? '<p class="member-hint">An account is required to reply; paid status never replaces sign-in.</p>' : '';
    detail.innerHTML = '<div class="detail"><div class="detail-header">' + avatarHTML(thread.author) +
      '<div class="detail-copy"><span class="thread-meta">' + tierHTML(thread.author.tier) + intentHTML(thread.intent) + '</span>' +
      '<h3 id="detail-heading">' + escapeHTML(thread.title) + '</h3><p class="byline">Started by ' + escapeHTML(thread.author.name) + ' · ' + timeLabel(thread.createdAt) + '</p></div>' + actionsHTML('thread', thread.id, thread.author.name) + '</div>' +
      '<p class="detail-body">' + escapeHTML(thread.body) + '</p>' + '<div class="replies" aria-label="Replies">' + repliesHTML + '</div>' +
      '<form id="reply-form" class="reply-form" data-thread="' + escapeHTML(thread.id) + '" novalidate>' +
      '<h4 class="form-title">Add a reply</h4><div class="field"><label for="reply-body">Your reply</label><textarea id="reply-body" name="body" maxlength="2000" placeholder="Write a thoughtful reply"' + disabled + '></textarea></div>' +
      '<div class="form-footer"><button class="button" type="submit"' + disabled + '>Post reply</button><p id="reply-status" class="status" role="status" aria-live="polite"></p></div>' + guestHint + '</form></div>';
  }

  function actionsHTML(type, id, name) {
    if (mode !== 'member' || name === demoMember.name) return '';
    return '<details class="post-actions"><summary aria-label="More actions for ' + escapeHTML(type) + ' by ' + escapeHTML(name) +
      '">⋯</summary><div class="post-actions-popover"><button type="button" data-report-type="' + escapeHTML(type) +
      '" data-report-target="' + escapeHTML(id) + '">Report ' + (type === 'reply' ? 'reply' : 'post') +
      '</button><button type="button" data-block-member="' + escapeHTML(name) + '">Block member</button></div></details><span class="report-feedback" role="status"></span>';
  }

  function findReportTarget(type, id) {
    var thread = threads.find(function (item) { return type === 'thread' && item.id === id; });
    if (thread) return { author: thread.author, label: 'Thread: ' + thread.title };
    var replyThread = threads.find(function (item) { return item.replies.some(function (reply) { return type === 'reply' && reply.id === id; }); });
    var reply = replyThread && replyThread.replies.find(function (item) { return item.id === id; });
    return reply ? { author: reply.author, label: 'Reply by ' + reply.author.name } : null;
  }

  function submitReport(type, targetId, reason) {
    if (mode !== 'member') return errorResult('account_required', 'Sign in with an account to report content.');
    if (reason === undefined) reason = 'other';
    if (reportReasons.indexOf(reason) < 0) return errorResult('invalid_reason', 'Choose a report reason.');
    var target = findReportTarget(type, targetId);
    if (!target) return errorResult('target_unavailable', 'That thread or reply is not available.');
    var duplicate = reports.find(function (item) { return item.reporter === demoMember.name && item.targetType === type && item.targetId === targetId; });
    if (duplicate) return { ok: false, duplicate: true, reason: 'duplicate_report', reportId: duplicate.id, message: 'You already reported this item. It remains in the human-review queue; it was not removed.' };
    var record = { id: 'local-report-' + nextReportId++, reporter: demoMember.name, targetType: type, targetId: targetId, targetLabel: target.label, reportedMember: target.author.name, reason: reason, status: 'pending human review', outcome: '' };
    reports.push(record);
    persistState();
    renderModerationQueue();
    return { ok: true, record: Object.assign({}, record), contentRemoved: false, message: 'Report added to the local human-review queue. Content remains visible.' };
  }

  function setBlocked(memberName, shouldBlock) {
    if (mode !== 'member') return errorResult('account_required', 'Sign in with an account to manage blocks.');
    if (typeof memberName !== 'string' || !findReportTarget('thread', threads.find(function (item) { return item.author.name === memberName; })?.id || '') && !threads.some(function (item) { return item.replies.some(function (reply) { return reply.author.name === memberName; }); })) return errorResult('member_unavailable', 'That member is not available.');
    var index = blockedMembers.indexOf(memberName);
    if (shouldBlock && index < 0) blockedMembers.push(memberName);
    if (!shouldBlock && index >= 0) blockedMembers.splice(index, 1);
    persistState();
    renderAll();
    return { ok: true, blocked: blockedMembers.indexOf(memberName) >= 0, member: memberName };
  }

  function reviewReport(reportId, outcome) {
    if (!ownerReview) return errorResult('moderator_preview_only', 'Open the moderation desk.');
    var record = reports.find(function (item) { return item.id === reportId; });
    if (!record) return errorResult('report_not_found', 'That report is not in the local queue.');
    if (record.status !== 'pending human review') return { ok: false, reason: 'already_reviewed', message: 'This report has already been reviewed.' };
    if (['no action', 'follow-up'].indexOf(outcome) < 0) return errorResult('invalid_outcome', 'Choose a human-review outcome.');
    record.status = 'reviewed by synthetic moderator';
    record.outcome = outcome;
    persistState();
    renderModerationQueue();
    return { ok: true, report: Object.assign({}, record), contentRemoved: false };
  }

  function renderModerationQueue() {
    var queue = document.getElementById('moderation-queue');
    if (!queue || !ownerReview) return;
    queue.hidden = false;
    var panel = document.getElementById('moderation-panel');
    if (panel) panel.hidden = false;
    queue.innerHTML = (reports.length ? reports.map(function (report) {
      return '<article class="queue-item"><strong>' + escapeHTML(report.targetLabel) + '</strong><p>Reason: ' + escapeHTML(report.reason === 'other' ? 'Not specified' : report.reason) + ' · reported member: ' + escapeHTML(report.reportedMember) + '</p><p>Status: ' + escapeHTML(report.status === 'reviewed by synthetic moderator' ? 'Reviewed' : 'Awaiting review') + (report.outcome ? ' · outcome: ' + escapeHTML(report.outcome) : '') + '</p>' + (report.status === 'pending human review' ? '<button class="button quiet" type="button" data-review-report="' + escapeHTML(report.id) + '" data-review-outcome="no action">Mark reviewed · no action</button> <button class="button quiet" type="button" data-review-report="' + escapeHTML(report.id) + '" data-review-outcome="follow-up">Mark reviewed · follow-up</button>' : '') + '</article>';
    }).join('') : '<p class="empty">No reports yet.</p>');
  }

  function renderAll() {
    renderMode();
    renderRooms();
    renderThreads();
    renderDetail();
    renderModerationQueue();
  }

  function errorResult(reason, message) {
    return { ok: false, reason: reason, message: message };
  }

  function createThread(input) {
    if (mode !== 'member') return errorResult('account_required', 'Sign in with an account to create a thread.');
    var room = rooms.find(function (item) { return item.id === input.roomId && (item.access === 'public' || mode === 'member'); });
    var title = typeof input.title === 'string' ? input.title.trim() : '';
    var body = typeof input.body === 'string' ? input.body.trim() : '';
    var intent = input.intent || null;
    if (!room || title.length < 3 || title.length > 120 || body.length < 10 || body.length > 4000 ||
        (intent !== null && ['listening', 'shared-experiences', 'advice'].indexOf(intent) < 0)) {
      return errorResult('invalid_input', 'Check the room, 3–120 character title, post text, and optional intent.');
    }
    var quota = currentQuota(Date.now());
    if (quota.kind === 'starter' && quota.remaining === 0) {
      return errorResult('quota_exceeded', 'Three successful threads/replies are already in the current rolling 24-hour window.');
    }
    var record = {
      id: 'local-thread-' + nextLocalId++, roomId: room.id, title: title, body: body, intent: intent,
      createdAt: Date.now(), author: demoMember, replies: []
    };
    threads.unshift(record);
    successfulContributions.push(record.createdAt);
    persistState();
    selectedRoom = record.roomId;
    selectedThreadId = record.id;
    renderAll();
    document.getElementById('thread-status').textContent = 'Thread posted.';
    return { ok: true, record: { id: record.id, roomId: record.roomId, title: record.title, body: record.body, intent: record.intent }, quota: currentQuota(record.createdAt) };
  }

  function createReply(threadId, input) {
    if (mode !== 'member') return errorResult('account_required', 'Sign in with an account to reply.');
    var thread = findVisibleThread(threadId);
    var body = typeof input === 'string' ? input.trim() : (input && typeof input.body === 'string' ? input.body.trim() : '');
    if (!thread) return errorResult('thread_not_found', 'The thread is not available in this view.');
    if (body.length < 1 || body.length > 2000) return errorResult('invalid_input', 'Reply text must be 1–2,000 characters.');
    var quota = currentQuota(Date.now());
    if (quota.kind === 'starter' && quota.remaining === 0) {
      return errorResult('quota_exceeded', 'Three successful threads/replies are already in the current rolling 24-hour window.');
    }
    var record = { id: 'local-reply-' + nextLocalId++, threadId: thread.id, body: body, createdAt: Date.now(), author: demoMember };
    thread.replies.push(record);
    successfulContributions.push(record.createdAt);
    persistState();
    selectedRoom = thread.roomId;
    selectedThreadId = thread.id;
    renderAll();
    var replyStatus = document.getElementById('reply-status');
    if (replyStatus) replyStatus.textContent = 'Reply posted.';
    return { ok: true, record: { id: record.id, threadId: record.threadId, body: record.body }, quota: currentQuota(record.createdAt) };
  }

  function selectRoom(roomId) {
    if (!accessibleRooms().some(function (room) { return room.id === roomId; })) return false;
    selectedRoom = roomId;
    selectedThreadId = null;
    renderAll();
    return true;
  }

  function setMode(nextMode) {
    mode = nextMode === 'member' ? 'member' : 'guest';
    if (!accessibleRooms().some(function (room) { return room.id === selectedRoom; })) selectedRoom = 'inner-revelations';
    selectedThreadId = null;
    renderAll();
    return snapshot();
  }

  function snapshot() {
    var quota = mode === 'member' ? currentQuota(Date.now()) : null;
    return {
      mode: mode,
      selectedRoom: selectedRoom,
      accessibleRoomIds: accessibleRooms().map(function (room) { return room.id; }),
      visibleThreadIds: visibleThreads().map(function (thread) { return thread.id; }),
      quota: quota ? { kind: quota.kind, used: quota.used, remaining: quota.remaining, resetAt: quota.resetAt } : null,
      successfulContributionCount: successfulContributions.length
    };
  }

  window.__IO_COMMONS_FORUM_PREVIEW__ = {
    getSnapshot: snapshot,
    setMode: setMode,
    selectRoom: selectRoom,
    createThread: createThread,
    createReply: createReply,
    submitReport: submitReport,
    setBlocked: setBlocked,
    getBlockedMembers: function () { return blockedMembers.slice(); },
    resetToDemo: resetToDemo,
  };

  if (ownerReview) {
    window.__IO_COMMONS_FORUM_PREVIEW__.reviewReport = reviewReport;
    window.__IO_COMMONS_FORUM_PREVIEW__.getModerationSnapshot = function () {
      return { reports: reports.map(function (item) { return Object.assign({}, item); }) };
    };
  }
  document.getElementById('reset-demo').addEventListener('click', resetToDemo);
  document.getElementById('guest-mode').addEventListener('click', function () { setMode('guest'); });
  document.getElementById('member-mode').addEventListener('click', function () { setMode('member'); });
  document.getElementById('room-list').addEventListener('click', function (event) {
    var button = event.target && typeof event.target.closest === 'function' ? event.target.closest('[data-room]') : null;
    if (button && button.dataset.room) selectRoom(button.dataset.room);
  });
  document.getElementById('thread-list').addEventListener('click', function (event) {
    var button = event.target && typeof event.target.closest === 'function' ? event.target.closest('[data-thread]') : null;
    var thread = button && button.dataset.thread ? findVisibleThread(button.dataset.thread) : null;
    if (thread) { selectedThreadId = thread.id; renderAll(); }
  });
  document.getElementById('thread-room').addEventListener('change', function (event) {
    if (event.target && event.target.value) selectedRoom = event.target.value;
    renderRooms();
    renderThreads();
    renderDetail();
  });
  document.getElementById('thread-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var result = createThread({
      roomId: document.getElementById('thread-room').value,
      intent: document.getElementById('thread-intent').value,
      title: document.getElementById('thread-title').value,
      body: document.getElementById('thread-body').value
    });
    var status = document.getElementById('thread-status');
    status.textContent = result.ok ? 'Thread posted.' : result.message;
    status.className = result.ok ? 'status' : 'status error';
  });
  document.getElementById('thread-detail').addEventListener('submit', function (event) {
    var form = event.target;
    if (!form) return;
    if (form.id !== 'reply-form') return;
    event.preventDefault();
    var result = createReply(form.getAttribute('data-thread'), document.getElementById('reply-body').value);
    var status = document.getElementById('reply-status');
    if (status) {
      status.textContent = result.ok ? 'Reply posted.' : result.message;
      status.className = result.ok ? 'status' : 'status error';
    }
  });
  var detailPanel = document.getElementById('thread-detail');
  var actionStatus = document.getElementById('post-action-status');
  detailPanel.addEventListener('click', function (event) {
    var button = event.target.closest('[data-report-target], [data-block-member]');
    if (!button) return;
    var actions = button.closest('details');
    actions.open = false;
    if (button.dataset.reportTarget) {
      actions.querySelector('summary').focus();
      var result = submitReport(button.dataset.reportType, button.dataset.reportTarget);
      actions.nextElementSibling.textContent = result.ok ? 'Report sent for review.' : result.message;
    } else {
      var block = setBlocked(button.dataset.blockMember, true);
      actionStatus.textContent = block.ok ? 'Member blocked.' : block.message;
      if (block.ok) document.getElementById('blocked-tools').querySelector('button')?.focus();
    }
  });
  detailPanel.addEventListener('keydown', function (event) {
    var actions = event.target.closest('details[open]');
    if (event.key === 'Escape' && actions) {
      actions.open = false;
      actions.querySelector('summary').focus();
    }
  });
  document.getElementById('blocked-tools').addEventListener('click', function (event) {
    var button = event.target.closest('[data-unblock-member]');
    if (!button) return;
    var result = setBlocked(button.dataset.unblockMember, false);
    actionStatus.textContent = result.ok ? 'Member unblocked.' : result.message;
    document.getElementById('member-mode').focus();
  });
  if (ownerReview) document.getElementById('moderation-queue').addEventListener('click', function (event) {
    var button = event.target.closest('[data-review-report]');
    if (button) reviewReport(button.dataset.reviewReport, button.dataset.reviewOutcome);
  });

  renderFrameStudy();
  renderAll();
  renderModerationQueue();
})();
