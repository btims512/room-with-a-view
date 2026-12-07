(() => {
  const photoRegistration = {
    "bedroom_bright_aligned.jpg": [
      1.0068119048, -0.0061753131, -0.0041468721, -0.0016326623, 1.0008007177,
      -0.0043663521, -0.0008160304, -0.0148149896, 1.0,
    ],
    "bedroom_dark.jpg": [
      1.023016373, -0.0060276472, -0.0121347193, -0.0046956268, 1.0156077529,
      -0.008814925, -0.0009458458, -0.0137958481, 1.0,
    ],
    "bedroom_finished.jpg": [
      1.0183299389, 0.0, -0.0091649695, 0.0, 1.0183299389, -0.0091649695, 0.0,
      0.0, 1.0,
    ],
    "family_1.jpg": [
      1.0170292635, 0.0002720194, -0.0135958228, -0.0143394711, 1.0105765742,
      -0.0024565824, -0.0035056552, -0.0151804789, 1.0,
    ],
    "family_2.jpg": [
      1.0170600447, -0.0028090101, -0.0122706784, -0.0134203562, 1.0089136096,
      -0.0023987522, -0.0025726524, -0.0170380291, 1.0,
    ],
    "family_3.jpg": [
      1.0180676632, -0.0031148464, -0.012151108, -0.0130537536, 1.0098715833,
      -0.002948174, -0.0013032475, -0.017166266, 1.0,
    ],
    "family_4.jpg": [
      1.0190328136, -0.0037828572, -0.0120468037, -0.0115950419, 1.0098481191,
      -0.0033831793, 0.0003635795, -0.0179080468, 1.0,
    ],
    "family_5.jpg": [
      1.0182710866, -0.0043955265, -0.0115795718, -0.0109439362, 1.0078133551,
      -0.0029336549, 0.0010774148, -0.0196107826, 1.0,
    ],
    "family_finished.jpg": [
      1.0060362173, 0.0, -0.0030181087, 0.0, 1.0060362173, -0.0030181087, 0.0,
      0.0, 1.0,
    ],
    "living_room_minus4.jpg": [
      1.0286390072, -0.0649592585, -0.0089202626, 0.0047433706, 0.9544012684,
      -0.0441079408, 0.0136381199, -0.1354596605, 1.0,
    ],
    "living_room_0.jpg": [
      1.0293186434, -0.0637915593, -0.0088589675, 0.0053187329, 0.9550835263,
      -0.0438977186, 0.0151301495, -0.1333058284, 1.0,
    ],
    "living_room_plus2.jpg": [
      1.0293057261, -0.0636827431, -0.0089014714, 0.0052806023, 0.9550727073,
      -0.0437809782, 0.0150610117, -0.1332497494, 1.0,
    ],
    "living_room_finished.jpg": [
      1.0060362173, 0.0, -0.0030181087, 0.0, 1.0060362173, -0.0030181087, 0.0,
      0.0, 1.0,
    ],
  };

  function registerPhoto(img) {
    const h = photoRegistration[img.getAttribute("src").split("/").pop()];
    if (!h) return;
    const viewport = img.closest(".comparison,.photo-area");
    const { width: w, height } = viewport.getBoundingClientRect();
    if (!w || !height) return;
    img.classList.add("registered-photo");
    const matrix = [
      h[0],
      (h[3] * height) / w,
      0,
      h[6] / w,
      (h[1] * w) / height,
      h[4],
      0,
      h[7] / height,
      0,
      0,
      1,
      0,
      h[2] * w,
      h[5] * height,
      0,
      h[8],
    ];
    img.style.transform = "matrix3d(" + matrix.join(",") + ")";
  }

  const registeredPhotos = [
    ...document.querySelectorAll(".comparison img,.photo-area img"),
  ];

  const registerAllPhotos = () => registeredPhotos.forEach(registerPhoto);
  registeredPhotos.forEach((img) =>
    img.addEventListener("load", () => registerPhoto(img)),
  );

  const photoSourceObserver = new MutationObserver((records) =>
    records.forEach(({ target }) => registerPhoto(target)),
  );

  registeredPhotos.forEach((img) =>
    photoSourceObserver.observe(img, {
      attributes: true,
      attributeFilter: ["src"],
    }),
  );

  if (typeof ResizeObserver !== "undefined") {
    const photoSizeObserver = new ResizeObserver(registerAllPhotos);
    new Set(
      registeredPhotos.map((img) => img.closest(".comparison,.photo-area")),
    ).forEach((viewport) => photoSizeObserver.observe(viewport));
  }

  window.addEventListener("resize", registerAllPhotos);
  registerAllPhotos();

  const lessonNav = document.querySelector(".nav");

  function fitPhotoToWindow() {
    const slide = document.querySelector(".slide.active");
    const stage = slide.querySelector(".stage");
    slide.style.removeProperty("--photo-column");
    if (!stage) return;
    const grid = stage.closest(".opening-grid, .method, .bracket, .blend");
    const photo = stage.querySelector(".comparison, .photo-area");
    const columns = getComputedStyle(grid).gridTemplateColumns.split(" ");
    if (columns.length < 2) return;
    for (let pass = 0; pass < 2; pass++) {
      const photoBox = photo.getBoundingClientRect();
      const photoTop = photoBox.top + window.scrollY;
      const captionHeight =
        stage.getBoundingClientRect().bottom - photoBox.bottom;
      const bottomEdge = window.innerHeight - lessonNav.offsetHeight - 16;
      const ratio = photoBox.width / photoBox.height;
      const photoWidth = Math.max(
        420,
        (bottomEdge - photoTop - captionHeight) * ratio,
      );
      const framing = grid.firstElementChild.offsetWidth - photoBox.width;
      slide.style.setProperty(
        "--photo-column",
        Math.round(photoWidth + framing) + "px",
      );
    }
  }

  window.addEventListener("resize", fitPhotoToWindow);
  fitPhotoToWindow();

  const total = 6;
  let current = 1,
    finishedSeen = false;
  const visitedChapters = new Set([1]);
  const done = [true, false, false, false, false, true],
    viewedFrames = new Set([1]),
    viewedInsights = new Set();
  let frameFinishViewed = false;
  const back = document.querySelector("#back-button"),
    next = document.querySelector("#next-button");
  const shell = document.querySelector(".shell"),
    sidebarToggle = document.querySelector("#sidebar-toggle");
  const sidebarBrand = document.querySelector(".sidebar-brand"),
    mast = document.querySelector(".mast");
  sidebarToggle.addEventListener("click", () => {
    const collapsed = shell.classList.toggle("sidebar-collapsed");
    fitPhotoToWindow();
    if (collapsed) mast.insertBefore(sidebarToggle, mast.firstChild);
    else sidebarBrand.appendChild(sidebarToggle);
    const label = collapsed ? "Show lesson outline" : "Hide lesson outline";
    sidebarToggle.setAttribute("aria-expanded", String(!collapsed));
    sidebarToggle.setAttribute("aria-label", label);
    sidebarToggle.title = label;
    sidebarToggle.focus({ preventScroll: true });
  });

  const comparison = document.querySelector("#comparison");
  const frameButtons = [...document.querySelectorAll("[data-frame]")];
  const frameFinishButton = document.querySelector("#frame-finish"),
    frameFinishedImage = document.querySelector("#frame-finished-image"),
    framePhoto = document.querySelector("#slide-3 .photo-area");
  const insightButtons = [...document.querySelectorAll("[data-insight]")];
  const finishButton = document.querySelector("#blend-finish");
  const answerButtons = [...document.querySelectorAll("[data-answer]")];
  const quiz = [
    {
      q: "The bedroom looks natural, but the view through its windows is solid white in the room exposure. What would you capture before moving the camera?",
      a: [
        "Try a local Highlights adjustment on that file and leave the setup.",
        "Keep the composition fixed and bracket across the shaded room and bright window view.",
        "Meter for the outdoors, then move closer to the window for a separate view shot.",
      ],
      key: 1,
      feedback: [
        "A local adjustment cannot restore detail that the room exposure did not record. Capture a darker view before changing the setup.",
        "The fixed bracket gives you both room and window detail with edges that can line up in a blend.",
        "A view exposure helps, but changing position makes the window edges harder to align with the room.",
      ],
    },
    {
      q: "A darker frame holds the view beyond the windows, but its bedroom is too dim. What is its best job in the blend?",
      a: [
        "Raise its overall exposure until the bedroom looks right.",
        "Use it as the entire image and lift its shadows heavily.",
        "Bring its outdoor detail into an aligned frame that holds the bedroom.",
      ],
      key: 2,
      feedback: [
        "A global lift can wash out the very outdoor detail this frame was captured to protect.",
        "Lifting the whole dark frame may reveal noise and still leaves you balancing two areas with one exposure.",
        "Use the darker frame where it contributes detail; let a separate aligned frame keep the bedroom comfortable.",
      ],
    },
    {
      q: "The living-room window has a clean frame in the room exposure. Which darker view should you choose?",
      a: [
        "The aligned frame with enough detail outside, even if another frame is darker.",
        "The darkest available frame, because maximum outdoor detail always looks best.",
        "A slightly shifted frame with the clearest trees; align the doorway later in editing.",
      ],
      key: 0,
      feedback: [
        "Choose enough outdoor detail and clean alignment. A still darker frame may make the view harder to keep believable.",
        "The darkest frame is not automatically useful; a too-dark exterior can look pasted into a bright room.",
        "The clearer trees are tempting, but a shifted camera complicates the doorway edge and can create artifacts.",
      ],
    },
    {
      q: "Your blended view has detail, but it looks pasted into the bright room. What is the first adjustment to check?",
      a: [
        "Darken the whole room to match the exterior view.",
        "Balance the view’s brightness against the room and inspect the window edges.",
        "Add contrast to the exterior so every leaf stands out.",
      ],
      key: 1,
      feedback: [
        "Darkening the whole room sacrifices the interior you meant to preserve and may still leave an obvious edge.",
        "A believable blend needs an appropriate light relationship and clean transitions around the window.",
        "More contrast may emphasize the mismatch; check brightness and edge transitions before adding detail.",
      ],
    },
    {
      q: "You have five aligned exposures. Three contribute useful detail; two add nothing new. What should you blend?",
      a: [
        "All five, because each bracketed shot should contribute to the finished photo.",
        "The middle and darkest frames only, since those always cover a window pull.",
        "The three useful frames, placing detail only where the scene needs it.",
      ],
      key: 2,
      feedback: [
        "The five-shot capture gives you options; including redundant frames can add complexity without improving the image.",
        "Those two might work, but the scene, not a fixed pair, determines whether a brighter frame helps the shadows.",
        "Select the frames that add needed detail. A five-shot bracket does not require five layers in the blend.",
      ],
    },
  ];

  function shuffled(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function makeQuestionDeck(previous = []) {
    const deck = shuffled(
      quiz.map((item, id) => {
        const options = shuffled(
          item.a.map((answer, index) => ({
            answer,
            feedback: item.feedback[index],
            correct: index === item.key,
          })),
        );
        return {
          id,
          q: item.q,
          a: options.map((x) => x.answer),
          feedback: options.map((x) => x.feedback),
          key: options.findIndex((x) => x.correct),
        };
      }),
    );
    if (
      previous.length &&
      deck.every((item, index) => item.id === previous[index])
    )
      [deck[0], deck[1]] = [deck[1], deck[0]];
    return deck;
  }

  let questionDeck = makeQuestionDeck();
  let questionIndex = 0,
    score = 0,
    answered = false,
    quizStarted = false;
  const quizIntro = document.querySelector("#quiz-intro");
  const quizPanel = document.querySelector("#quiz-panel"),
    quizResult = document.querySelector("#quiz-result"),
    quizAdvance = document.querySelector("#quiz-advance"),
    quizRetry = document.querySelector("#quiz-retry"),
    quizFeedback = document.querySelector("#feedback");
  const frameData = {
    1: [
      "Protect the view",
      "The darkest frame holds detail near the brightest family-room windows.",
      "darkest family-room bracket: window view retained, room dark",
    ],
    2: [
      "Hold bright edges",
      "A slightly lighter frame shows more of the room while preserving much of the view.",
      "second family-room bracket: room dim, window detail visible",
    ],
    3: [
      "Anchor the space",
      "The middle frame provides a starting point for judging room brightness; its windows may still lose detail.",
      "middle family-room bracket: room detail visible, windows bright",
    ],
    4: [
      "Open interior detail",
      "A brighter frame reveals floor and wall detail that remains dim in darker shots.",
      "fourth family-room bracket: room brighter, windows fading",
    ],
    5: [
      "Reach the shadows",
      "The brightest frame reaches the deepest shadows, while window highlights may clip.",
      "brightest family-room bracket: room bright, windows washed out",
    ],
  };

  function updateOutline() {
    document.querySelectorAll("[data-chapter]").forEach((item) => {
      const n = Number(item.dataset.chapter),
        complete = n < 6 ? done[n - 1] : visitedChapters.has(6);
      item.disabled = !visitedChapters.has(n);
      item.classList.toggle("current", n === current);
      item.classList.toggle("complete", complete);
      if (n === current) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
      item.querySelector(".chapter-state").textContent =
        n === current
          ? complete
            ? "Current · Complete"
            : "Current"
          : complete
            ? "✓ Complete"
            : visitedChapters.has(n)
              ? "Resume"
              : "Locked";
    });
  }

  function updateGate() {
    updateOutline();
    const completed =
      done.slice(0, 5).filter(Boolean).length +
      (visitedChapters.has(6) ? 1 : 0);
    document.querySelector("#sidebar-progress-bar").style.width =
      (completed / total) * 100 + "%";
    document.querySelector("#sidebar-progress-text").textContent =
      completed + " of " + total + " sections complete";
    document
      .querySelector(".sidebar-progress-track")
      .setAttribute("aria-valuenow", String(completed));
    next.disabled = current === total || !done[current - 1];
  }

  function go(n) {
    if (n < 1 || n > total) return;
    if (!visitedChapters.has(n) && !(n === current + 1 && done[current - 1]))
      return;
    visitedChapters.add(n);
    current = n;
    document
      .querySelectorAll(".slide")
      .forEach((s) => s.classList.toggle("active", s.id === "slide-" + n));
    window.scrollTo(0, 0);
    fitPhotoToWindow();
    back.disabled = n === 1;
    updateGate();
    document.querySelector("#title-" + n).focus({ preventScroll: true });
  }

  function reset() {
    visitedChapters.clear();
    visitedChapters.add(1);
    done.fill(false, 0, 5);
    done[0] = true;
    viewedFrames.clear();
    viewedFrames.add(1);
    viewedInsights.clear();
    finishedSeen = false;
    finishButton.disabled = true;
    finishButton.hidden = true;
    finishButton.classList.remove("is-ready");
    finishButton.setAttribute("aria-pressed", "false");
    finishButton.querySelector(".completion-check").hidden = true;
    document.querySelector(".finish-arrow").hidden = false;
    document.querySelector("#review-brackets").hidden = true;
    document.querySelector("#blend-guide-title").textContent =
      "Explore the exposure choices.";
    document.querySelector("#blend-guide-copy").textContent =
      "Select 1 · View beside the glass door. Then explore the sofa and shaded leaves. Each exposure changes the whole frame.";
    document.querySelector("#blend-progress-label").textContent =
      "01 / Start at the view";
    document.querySelector("#blend-count").textContent = "0 of 3 explored";
    comparison.style.setProperty("--split", "50%");
    comparison.dataset.split = "50";
    comparison.setAttribute("aria-valuenow", "50");
    comparison.setAttribute(
      "aria-valuetext",
      "50% finished photograph revealed",
    );
    document
      .querySelector("#method-reveal")
      .setAttribute("aria-expanded", "false");
    document.querySelector("#method-insight").hidden = true;
    document.querySelector("#method-check").hidden = true;
    document.querySelector("#method-cue").hidden = false;
    frameButtons.forEach((b) => {
      const first = b.dataset.frame === "1";
      b.dataset.viewed = String(first);
      b.setAttribute("aria-pressed", String(first));
      b.querySelector(".completion-check").hidden = !first;
      b.querySelector(".frame-status").textContent = first ? "Viewed" : "";
    });
    document.querySelector("#frame-image").src =
      "assets/images/family-room/family_1.jpg";
    document.querySelector("#frame-image").alt = frameData[1][2];
    document.querySelector("#frame-name").textContent = "1 / Protect the view";
    document.querySelector("#frame-detail").innerHTML =
      "<strong>1 · Protect the view</strong>" + frameData[1][1];
    document.querySelector("#slide-3 .photo-area").dataset.badge =
      "Family room bracket · darkest";
    frameFinishViewed = false;
    frameFinishButton.hidden = true;
    frameFinishButton.setAttribute("aria-pressed", "false");
    frameFinishButton.textContent = "See finished edit →";
    frameFinishedImage.hidden = true;
    framePhoto.classList.remove("showing-finished");
    document.querySelector("#frame-image").removeAttribute("aria-hidden");
    document.querySelector("#frame-finish-status").textContent = "";
    document.querySelector("#slide-3 .stage-head .small").textContent =
      "Darkest → brightest";
    insightButtons.forEach((b) => {
      b.disabled = b.dataset.insight !== "1";
      b.dataset.viewed = "false";
      b.setAttribute("aria-pressed", "false");
    });
    document.querySelectorAll("[data-guide-tick]").forEach((b) => {
      b.dataset.viewed = "false";
      b.textContent = b.dataset.guideTick;
    });
    showBlend(0);
    resetQuiz();
    current = 6;
    go(1);
  }

  const exitDialog = document.querySelector("#exit-quiz-dialog");
  let pendingExit = null,
    exitTrigger = null;

  function navigateFromQuiz(n, trigger) {
    if (n === current) return;
    if (current === 5 && quizStarted && quizResult.hidden) {
      pendingExit = n;
      exitTrigger = trigger;
      exitDialog.showModal();
      document.querySelector("#stay-quiz").focus();
      return;
    }
    document.querySelector(".outline-toggle").open = false;
    go(n);
  }

  function stayInQuiz() {
    exitDialog.close();
    pendingExit = null;
    exitTrigger?.focus();
  }

  document.querySelector("#stay-quiz").addEventListener("click", stayInQuiz);
  exitDialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    stayInQuiz();
  });

  exitDialog.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const first = document.querySelector("#stay-quiz"),
      last = document.querySelector("#confirm-exit");
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  document.querySelector("#confirm-exit").addEventListener("click", () => {
    const destination = pendingExit;
    exitDialog.close();
    pendingExit = null;
    resetQuiz();
    document.querySelector(".outline-toggle").open = false;
    go(destination);
  });

  document.querySelectorAll("[data-chapter]").forEach((button) =>
    button.addEventListener("click", () => {
      const n = Number(button.dataset.chapter);
      if (!visitedChapters.has(n)) return;
      navigateFromQuiz(n, button);
    }),
  );

  back.addEventListener("click", () => navigateFromQuiz(current - 1, back));
  next.addEventListener("click", () => {
    if (current < total) go(current + 1);
  });

  function updateComparison(value) {
    const n = Math.max(0, Math.min(100, Math.round(value)));
    comparison.style.setProperty("--split", n + "%");
    comparison.dataset.split = String(n);
    comparison.setAttribute("aria-valuenow", String(n));
    comparison.setAttribute(
      "aria-valuetext",
      n === 0
        ? "Bright exposure with washed-out windows"
        : n === 100
          ? "Finished photograph with window detail"
          : n + "% finished photograph revealed",
    );
  }

  comparison.addEventListener("keydown", (e) => {
    const n = Number(comparison.dataset.split);
    const target =
      e.key === "ArrowLeft" || e.key === "ArrowDown"
        ? n - 5
        : e.key === "ArrowRight" || e.key === "ArrowUp"
          ? n + 5
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? 100
              : null;
    if (target === null) return;
    e.preventDefault();
    updateComparison(target);
  });

  let dragPointer = null;

  function updateFromPointer(e) {
    const r = comparison.getBoundingClientRect();
    updateComparison(
      Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 100,
    );
  }

  function stopDrag() {
    dragPointer = null;
    document.body.classList.remove("is-comparing");
  }

  comparison.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    dragPointer = e.pointerId;
    document.body.classList.add("is-comparing");
    window.getSelection()?.removeAllRanges();
    updateFromPointer(e);
    if (comparison.setPointerCapture) comparison.setPointerCapture(e.pointerId);
  });

  comparison.addEventListener("pointermove", (e) => {
    if (dragPointer !== e.pointerId) return;
    if (!(e.buttons & 1)) {
      stopDrag();
      return;
    }
    if (e.pointerType === "mouse" && e.cancelable) e.preventDefault();
    updateFromPointer(e);
  });

  comparison.addEventListener("pointerup", stopDrag);
  comparison.addEventListener("pointercancel", stopDrag);
  comparison.addEventListener("lostpointercapture", stopDrag);
  comparison.addEventListener("dragstart", (e) => e.preventDefault());
  window.addEventListener("pointerup", stopDrag);
  window.addEventListener("pointercancel", stopDrag);
  window.addEventListener("blur", stopDrag);
  document.querySelector("#method-reveal").addEventListener("click", (e) => {
    e.currentTarget.setAttribute("aria-expanded", "true");
    document.querySelector("#method-insight").hidden = false;
    document.querySelector("#method-cue").hidden = true;
    document.querySelector("#method-check").hidden = false;
    done[1] = true;
    updateGate();
  });

  frameButtons.forEach((b) =>
    b.addEventListener("click", () => {
      const n = Number(b.dataset.frame),
        [name, detail, alt] = frameData[n];
      frameFinishedImage.hidden = true;
      framePhoto.classList.remove("showing-finished");
      document.querySelector("#frame-image").removeAttribute("aria-hidden");
      frameFinishButton.setAttribute("aria-pressed", "false");
      frameFinishButton.textContent = frameFinishViewed
        ? "View finished edit again →"
        : "See finished edit →";
      document.querySelector("#slide-3 .stage-head .small").textContent =
        "Darkest → brightest";
      document.querySelector("#frame-image").src =
        "assets/images/family-room/family_" + n + ".jpg";
      document.querySelector("#frame-image").alt = alt;
      document.querySelector("#frame-name").textContent = n + " / " + name;
      document.querySelector("#frame-detail").innerHTML =
        "<strong>" + n + " · " + name + "</strong>" + detail;
      document.querySelector("#slide-3 .photo-area").dataset.badge =
        "Family room bracket · " +
        ["darkest", "still dark", "middle", "brighter", "brightest"][n - 1];
      frameButtons.forEach((x) =>
        x.setAttribute("aria-pressed", String(x === b)),
      );
      viewedFrames.add(n);
      b.dataset.viewed = "true";
      b.querySelector(".completion-check").hidden = false;
      b.querySelector(".frame-status").textContent = "Viewed";
      if (viewedFrames.size === 5 && !frameFinishViewed) {
        frameFinishButton.hidden = false;
        document.querySelector("#frame-finish-status").textContent =
          "All five exposures explored. Select See finished edit to continue.";
      }
      done[2] = frameFinishViewed;
      updateGate();
    }),
  );

  frameFinishButton.addEventListener("click", () => {
    if (viewedFrames.size !== 5) return;
    frameFinishViewed = true;
    done[2] = true;
    frameButtons.forEach((b) => b.setAttribute("aria-pressed", "false"));
    frameFinishButton.setAttribute("aria-pressed", "true");
    frameFinishButton.textContent = "✓ Finished edit";
    framePhoto.classList.remove("showing-finished");
    frameFinishedImage.hidden = false;
    document.querySelector("#frame-image").setAttribute("aria-hidden", "true");
    void framePhoto.offsetWidth;
    framePhoto.classList.add("showing-finished");
    framePhoto.dataset.badge = "Published finished edit";
    document.querySelector("#frame-name").textContent =
      "Finished family-room photo";
    document.querySelector("#slide-3 .stage-head .small").textContent =
      "Compare with the bracket frames";
    document.querySelector("#frame-detail").innerHTML =
      "<strong>Selection is only the first step</strong>A finished photo may also need tone and color work, local adjustments, straightening, and cleanup. It is more than a one-click merge.";
    document.querySelector("#frame-finish-status").textContent =
      "Finished edit viewed. Compare any bracket again or continue.";
    updateGate();
  });

  const blendStages = {
    0: [
      "assets/images/living-room/living_room_0.jpg",
      "Explore the room",
      "Room reference · 0 EV",
      "0 EV living-room bracket, ready to explore",
      "Start at the glass door. Which exposure keeps the view beyond it?",
    ],
    1: [
      "assets/images/living-room/living_room_minus4.jpg",
      "Protect the view",
      "Bracket 1 · −4 EV",
      "−4 EV living-room bracket: view retained, room dark",
      "The darker exposure retains detail beyond the glass, while the room remains dim.",
    ],
    2: [
      "assets/images/living-room/living_room_0.jpg",
      "Anchor the room",
      "Bracket 2 · 0 EV",
      "0 EV living-room bracket: room visible, exterior brighter",
      "The middle exposure holds the room closer to natural brightness; exterior highlights are less protected.",
    ],
    3: [
      "assets/images/living-room/living_room_plus2.jpg",
      "Reach the shadows",
      "Bracket 3 · +2 EV",
      "+2 EV living-room bracket: shadows open, exterior washed out",
      "The brighter exposure reveals the darker interior, but the view loses detail. Now compare the three choices with a finished edit of this room.",
    ],
  };

  let captureResetTimer,
    lastCaptureTime = -Infinity;

  function playShutter() {
    const now = performance.now();
    if (now - lastCaptureTime < 1000) return;
    lastCaptureTime = now;
    const photo = document.querySelector("#blend-photo");
    clearTimeout(captureResetTimer);
    photo.classList.remove("is-capturing");
    void photo.offsetWidth;
    photo.classList.add("is-capturing");
    captureResetTimer = setTimeout(
      () => photo.classList.remove("is-capturing"),
      430,
    );
  }

  function showBlend(n) {
    const [src, title, badge, alt, caption] = blendStages[n];
    const photo = document.querySelector("#blend-photo");
    photo.classList.remove("is-finishing");
    document.querySelector("#blend-finished-image").hidden = true;
    document.querySelector("#blend-confirm").hidden = true;
    if (n === 0) {
      clearTimeout(captureResetTimer);
      photo.classList.remove("is-capturing");
    }
    document.querySelector("#blend-image").src = src;
    document.querySelector("#blend-image").alt = alt;
    document.querySelector("#blend-image").removeAttribute("aria-hidden");
    document.querySelector("#blend-name").textContent = n
      ? n + " / " + title
      : title;
    document.querySelector("#blend-source").textContent = n
      ? "Bracket exposure"
      : "0 EV reference";
    photo.dataset.badge = badge;
    document.querySelector("#blend-caption").textContent = caption;
    finishButton.setAttribute("aria-pressed", "false");
    document.querySelector(".finish-arrow").hidden = false;
    finishButton.removeAttribute("aria-current");
    insightButtons.forEach((b) =>
      b.setAttribute("aria-pressed", String(Number(b.dataset.insight) === n)),
    );
  }

  insightButtons.forEach((b) =>
    b.addEventListener("click", () => {
      const n = Number(b.dataset.insight);
      if (b.disabled) return;
      viewedInsights.add(n);
      showBlend(n);
      playShutter();
      b.dataset.viewed = "true";
      const tick = document.querySelector('[data-guide-tick="' + n + '"]');
      tick.dataset.viewed = "true";
      tick.textContent = "✓";
      if (n < 3) insightButtons[n].disabled = false;
      if (viewedInsights.size === 3 && finishButton.disabled) {
        finishButton.disabled = false;
        finishButton.hidden = false;
        finishButton.classList.add("is-ready");
      }
      document.querySelector("#blend-count").textContent =
        viewedInsights.size + " of 3 explored";
      document.querySelector("#blend-progress-label").textContent = [
        "",
        "01 / View",
        "02 / Room",
        "03 / Shadows",
      ][n];
      document.querySelector("#blend-guide-title").textContent = [
        "",
        "The view needs a darker frame.",
        "The room needs its own exposure.",
        "A brighter frame opens the shadows.",
      ][n];
      document.querySelector("#blend-guide-copy").textContent = [
        "",
        "The −4 EV exposure keeps outdoor detail visible through the glass. Its room is deliberately dark. Next, inspect the sofa.",
        "The 0 EV exposure holds the room at a more natural brightness. Next, inspect the shaded leaves on the left.",
        "The +2 EV exposure opens the dark leaves and furniture. The view gets too bright. Select Put it all together to see the finished photo.",
      ][n];
      document.querySelector("#review-brackets").hidden = true;
      done[3] = finishedSeen;
      updateGate();
    }),
  );

  finishButton.addEventListener("click", () => {
    if (finishButton.disabled) return;
    finishedSeen = true;
    done[3] = true;
    finishButton.hidden = true;
    finishButton.classList.remove("is-ready");
    const photo = document.querySelector("#blend-photo");
    clearTimeout(captureResetTimer);
    photo.classList.remove("is-capturing");
    document.querySelector("#blend-image").setAttribute("aria-hidden", "true");
    document.querySelector("#blend-finished-image").hidden = false;
    document.querySelector("#blend-confirm").hidden = false;
    photo.classList.add("is-finishing");
    document.querySelector("#blend-name").textContent = "Finished photograph";
    document.querySelector("#blend-source").textContent = "Finished edit";
    photo.dataset.badge = "Finished edit";
    document.querySelector("#blend-caption").textContent =
      "The finished edit balances the room and exterior. Compare its brightness and edges with the three bracket frames.";
    insightButtons.forEach((b) => b.setAttribute("aria-pressed", "false"));
    finishButton.setAttribute("aria-pressed", "true");
    finishButton.querySelector(".completion-check").hidden = false;
    document.querySelector(".finish-arrow").hidden = true;
    document.querySelector("#blend-progress-label").textContent =
      "04 / Finished photograph";
    document.querySelector("#blend-guide-title").textContent =
      "One finished image.";
    document.querySelector("#blend-guide-copy").textContent =
      "Compare the supplied final edit with the aligned bracket frames. The view stays believable beside the room.";
    document.querySelector("#review-brackets").hidden = false;
    document.querySelector("#blend-guide-title").focus({ preventScroll: true });
    updateGate();
  });

  document.querySelector("#review-brackets").addEventListener("click", () => {
    showBlend(3);
    finishButton.querySelector(".completion-check").hidden = true;
    finishButton.hidden = false;
    finishButton.classList.add("is-ready");
    document.querySelector("#blend-progress-label").textContent =
      "03 / Shadows";
    document.querySelector("#blend-guide-title").textContent =
      "A brighter frame opens the shadows.";
    document.querySelector("#blend-guide-copy").textContent =
      "The +2 EV exposure opens the dark leaves and furniture. The view gets too bright; the finished photo uses only the detail it needs.";
    document.querySelector("#review-brackets").hidden = true;
    insightButtons[2].focus();
  });

  function renderQuestion() {
    const item = questionDeck[questionIndex];
    answered = false;
    quizPanel.hidden = !quizStarted;
    quizIntro.hidden = quizStarted;
    quizResult.hidden = true;
    quizAdvance.hidden = true;
    document.querySelector("#quiz-count").textContent =
      "Question " + (questionIndex + 1) + " of " + questionDeck.length;
    document.querySelector("#quiz-question").textContent = item.q;
    answerButtons.forEach((b, i) => {
      b.disabled = false;
      b.classList.remove("correct", "incorrect");
      b.querySelector(".answer-text").textContent = item.a[i];
    });
    quizFeedback.className = "feedback";
    quizFeedback.textContent = "";
  }

  function resetQuiz(start = false) {
    questionDeck = makeQuestionDeck(questionDeck.map((item) => item.id));
    quizStarted = start;
    questionIndex = 0;
    score = 0;
    answered = false;
    done[4] = false;
    quizRetry.hidden = true;
    renderQuestion();
    updateGate();
  }

  answerButtons.forEach((b) =>
    b.addEventListener("click", () => {
      if (answered || !quizStarted) return;
      answered = true;
      const item = questionDeck[questionIndex],
        choice = Number(b.dataset.answer),
        right = choice === item.key;
      if (right) score++;
      b.classList.add(right ? "correct" : "incorrect");
      answerButtons[item.key].classList.add("correct");
      answerButtons.forEach((x) => (x.disabled = true));
      quizFeedback.className = "feedback show" + (right ? "" : " wrong");
      quizFeedback.textContent =
        (right ? "Correct. " : "Not quite. ") +
        item.feedback[choice] +
        (right ? "" : " Best choice: " + item.a[item.key]);
      quizAdvance.textContent =
        questionIndex === questionDeck.length - 1
          ? "See my result →"
          : "Next question →";
      quizAdvance.hidden = false;
      quizAdvance.focus();
    }),
  );

  quizAdvance.addEventListener("click", () => {
    if (!answered) return;
    if (questionIndex < questionDeck.length - 1) {
      questionIndex++;
      renderQuestion();
      document.querySelector("#quiz-question").focus();
      return;
    }
    const passed = score >= 3;
    done[4] = passed;
    quizPanel.hidden = true;
    quizResult.hidden = false;
    document.querySelector("#result-title").textContent = passed
      ? "Passed · " + score + "/5 (" + score * 20 + "%)"
      : "Try again · " + score + "/5 (" + score * 20 + "%)";
    document.querySelector("#result-detail").textContent = passed
      ? "You can move to the final takeaway. The key is to keep the camera fixed, select useful exposures, and blend the view believably."
      : "A score of 3/5 (60%) unlocks the final page. Review the feedback and try the five decisions again.";
    quizRetry.hidden = passed;
    updateGate();
    document.querySelector("#result-title").focus();
  });

  document.querySelector("#quiz-start").addEventListener("click", () => {
    resetQuiz(true);
    document.querySelector("#quiz-question").focus();
  });

  quizRetry.addEventListener("click", () => {
    resetQuiz(true);
    document.querySelector("#quiz-question").focus();
  });

  renderQuestion();
  updateGate();
})();
