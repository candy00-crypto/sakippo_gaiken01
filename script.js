const START_KEY = "sakippo_diagnosis_started_at";
// 診断結果を保存しておくキー（1人1回きり判定用）
const RESULT_KEY = "sakippo_diagnosis_result_v1";

const questions = [
  {
    text: "①人と会う日の朝、外出前に鏡で髪や顔周りを軽く整える。",
    a: "A：鏡は見ずにそのまま出る",
    b: "B：鏡を見て身だしなみ整える",
    correct: "B",
  },
  {
    text: "②人と会う前に爪が伸びてたらどうする？",
    a: "A：爪は伸びても気にしない",
    b: "B：爪は短く清潔に整える",
    correct: "B",
  },
  {
    text: "③メガネやアクセサリーの汚れに気づいたら？",
    a: "A：汚れてても気にしない",
    b: "B：気づいたらその場で拭く",
    correct: "B",
  },
  {
    text: "④寝坊して外出する時、どうする？",
    a: "A：顔や歯は磨かずそのまま出る",
    b: "B：最低限水洗いや整える",
    correct: "B",
  },
  {
    text: "⑤靴は見られている前提で少し気を使う。",
    a: "A：履ければOK、状態不問",
    b: "B：最低限綺麗に見える靴を履く",
    correct: "B",
  },
  {
    text: "⑥口臭や息のケアは？",
    a: "A：気にしたことがほぼない",
    b: "B：人と会う日はケアする意識がある",
    correct: "B",
  },
  {
    text: "⑦写真に写るときは、最低限どうする？",
    a: "A：写ればいい、写りは気にしない",
    b: "B：表情や姿勢だけでも整える",
    correct: "B",
  },
  {
    text: "⑧清潔感のために",
    a: "A：風呂は適当",
    b: "B：毎日しっかり洗う",
    correct: "B",
  },
  {
    text: "⑨手を繋ぐ前",
    a: "A：何も気にしない",
    b: "B：手汗がないか気をつける",
    correct: "B",
  },
  {
    text: "⑩人と会う時の食事はどうしてる？",
    a: "A：姿勢も音も気にしない派",
    b: "B：丁寧に食べることを意識",
    correct: "B",
  },
];

const startBtn = document.getElementById("startBtn");
const confirmModal = document.getElementById("confirmModal");
const limitModal = document.getElementById("limitModal");
const loadingModal = document.getElementById("loadingModal");
const confirmStartBtn = document.getElementById("confirmStartBtn");
const cancelStartBtn = document.getElementById("cancelStartBtn");
const limitOkBtn = document.getElementById("limitOkBtn");

const questionSection = document.getElementById("questionSection");
const resultSection = document.getElementById("resultSection");
const heroSection = document.getElementById("heroSection");
const questionText = document.getElementById("questionText");
const currentQuestionNumber = document.getElementById(
  "currentQuestionNumber"
);
const gaugeFill = document.getElementById("gaugeFill");
const answerABtn = document.getElementById("answerABtn");
const answerBBtn = document.getElementById("answerBBtn");
const answerHint = document.getElementById("answerHint");
const prevQuestionBtn = document.getElementById("prevQuestionBtn");

const compatibilityPercent = document.getElementById("compatibilityPercent");
const percentForMessage = document.getElementById("percentForMessage");
const resultMessage = document.getElementById("resultMessage");
const moreBtn = document.getElementById("moreBtn");
const resultImage = document.getElementById("resultImage");

let currentIndex = 0;
let answered = false;
let userAnswers = new Array(questions.length).fill(null);

function hasLimit() {
  // 診断結果が保存されている = すでに1度診断を完了している
  const stored = localStorage.getItem(RESULT_KEY);
  return !!stored;
}

function openConfirmModal() {
  confirmModal.classList.remove("hidden");
}

function closeConfirmModal() {
  confirmModal.classList.add("hidden");
}

function openLimitModal() {
  limitModal.classList.remove("hidden");
}

function closeLimitModal() {
  limitModal.classList.add("hidden");
}

function openLoadingModal() {
  loadingModal.classList.remove("hidden");
}

function closeLoadingModal() {
  loadingModal.classList.add("hidden");
}

function resetState() {
  currentIndex = 0;
  answered = false;
  userAnswers = new Array(questions.length).fill(null);
  resultSection.classList.add("hidden");
  questionSection.classList.remove("hidden");
  if (heroSection) {
    heroSection.classList.add("quiz-mode-hidden");
  }
  updateQuestion();
}

function updateGauge() {
  const answeredCount = userAnswers.filter((a) => a !== null).length;
  const progress = (answeredCount / questions.length) * 100;
  gaugeFill.style.width = `${progress}%`;
}

function updateQuestion() {
  const q = questions[currentIndex];
  currentQuestionNumber.textContent = currentIndex + 1;
  questionText.textContent = q.text;
  answerABtn.textContent = q.a;
  answerBBtn.textContent = q.b;

  if (currentIndex === 0) {
    answerHint.textContent = "直感で、これかもと思う方を選んでね♡";
  } else if (currentIndex < questions.length - 1) {
    answerHint.textContent = "テンポよく答えていくほど、本音に近づいていきます。";
  } else {
    answerHint.textContent = "これが最後の質問。ドキドキしながら選んでみてください。";
  }

  // 1問目のときは戻るボタンを非表示
  if (prevQuestionBtn) {
    if (currentIndex === 0) {
      prevQuestionBtn.classList.add("hidden");
    } else {
      prevQuestionBtn.classList.remove("hidden");
    }
  }

  updateGauge();
}

function calcCompatibility() {
  let wrongCount = 0;
  userAnswers.forEach((ans, index) => {
    if (ans && ans !== questions[index].correct) {
      wrongCount += 1;
    }
  });
  if (wrongCount === 0) return 97;
  if (wrongCount <= 2) return 95;
  return 87;
}

function saveResult(percent) {
  const data = {
    percent,
    savedAt: Date.now(),
  };
  try {
    localStorage.setItem(RESULT_KEY, JSON.stringify(data));
  } catch (e) {
    // localStorage が使えない場合は何もしない
  }
}

function loadSavedResult() {
  const raw = localStorage.getItem(RESULT_KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data.percent !== "number") return null;
    return data;
  } catch (e) {
    return null;
  }
}

function getResultMessage(percent) {
  if (percent === 87) {
    return (
      "87％だったね！！！\n" +
      "ちょっと惜しいけど、ここまで高いのはなかなかすごい・・・\n\n" +
      "今回の外見の相性で、\n" +
      "あなたとさきっぽが外見からも相性いいって分かったので\n" +
      "もっとさきっぽのこと知ってほしいし、\n" +
      "特別な距離で繋がりたい。\n\n" +
      "だから、３つ全部の診断を試してもっと\n" +
      "あなたのことを教えて欲しいな。\n\n" +
      "お約束の特典を用意しました💗\n" +
      "さきっぽの“裏企画の特典”を覗いてください。\n\n" +
      "鍵垢のDMに「外見の相性診断の特典希望」\n" +
      "って送ってください！！！！"
    );
  }
  if (percent === 97) {
    return (
      "97%（運命級・ほぼ理想の相手）\n\n" +
      "【運命レベルで相性バッチリ…！】\n" +
      "ここまで一致するの、正直びっくり…\n" +
      "価値観も温度感も、さきっぽが“こうされたら嬉しい”って部分を\n" +
      "自然に分かってくれる人ってなかなかいないのに…。\n\n" +
      "もし現実に出会ってたら、何気なく隣に座って\n" +
      "当たり前に仲良くなってた気がする…♡\n\n" +
      "距離を縮めたら、恋に落ちるまでたぶん時間かからないと思います♡"
    );
  }
  if (percent === 95) {
    return (
      "95%（ほぼ理想・恋愛圏内）\n\n" +
      "めちゃくちゃ相性いい。恋人候補ゾーン♡ 考え方も近いし、話も合いそうで、「この人なら素でいられるかも」って思える距離感。まだ全部が完璧に噛み合ってるわけじゃないけど、その“余白”が逆にワクワクする…♡ これから仲が深まるほど、もっと惹かれていくタイプの相性です♡"
    );
  }
  return "";
}

function renderResult(percent) {
  compatibilityPercent.textContent = `${percent}%`;
  percentForMessage.textContent = `${percent}%`;

  if (resultImage) {
    let src = "";
    let alt = "";
    if (percent === 97) {
      src = "IMG_9077.jpg";
      alt = "相性97％の診断結果イメージ（ピースの写真）";
    } else if (percent === 95) {
      src = "IMG_9076.jpg";
      alt = "相性95％の診断結果イメージ（考えポーズの写真）";
    } else {
      src = "IMG_9078.jpg";
      alt = "相性87％の診断結果イメージ（頬杖ポーズの写真）";
    }
    resultImage.src = src;
    resultImage.alt = alt;
  }

  questionSection.classList.add("hidden");
  resultSection.classList.remove("hidden");
  if (heroSection) {
    heroSection.classList.add("quiz-mode-hidden");
  }
}

function showResult() {
  const percent = calcCompatibility();
  saveResult(percent);
  renderResult(percent);
}

function handleAnswer(answer) {
  if (answered) return;
  answered = true;

  userAnswers[currentIndex] = answer;

  const isLast = currentIndex === questions.length - 1;

  if (isLast) {
    updateGauge();
    openLoadingModal();
    setTimeout(() => {
      closeLoadingModal();
      showResult();
      answered = false;
    }, 3000);
  } else {
    currentIndex += 1;
    setTimeout(() => {
      answered = false;
      updateQuestion();
    }, 220);
  }
}

startBtn.addEventListener("click", () => {
  if (hasLimit()) {
    openLimitModal();
    return;
  }
  openConfirmModal();
});

confirmStartBtn.addEventListener("click", () => {
  closeConfirmModal();
  localStorage.setItem(START_KEY, String(Date.now()));
  resetState();
  window.scrollTo({
    top: questionSection.offsetTop - 16,
    behavior: "smooth",
  });
});

cancelStartBtn.addEventListener("click", () => {
  closeConfirmModal();
});

limitOkBtn.addEventListener("click", () => {
  closeLimitModal();
});

answerABtn.addEventListener("click", () => handleAnswer("A"));
answerBBtn.addEventListener("click", () => handleAnswer("B"));

moreBtn.addEventListener("click", () => {
  window.open(
    "https://note.com/preview/nd35f97e35b82?prev_access_key=db6277c6976bd64343468ed749454871",
    "_blank"
  );
});

if (prevQuestionBtn) {
  prevQuestionBtn.addEventListener("click", () => {
    if (currentIndex === 0 || answered) return;
    currentIndex -= 1;
    updateQuestion();
  });
}

// ページを開いたときに、過去の診断結果があれば最初の結果画面をそのまま表示
const saved = loadSavedResult();
if (saved && typeof saved.percent === "number") {
  renderResult(saved.percent);
}


