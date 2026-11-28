(function () {
  const app = document.getElementById("app");
  const state = {
    screen: "subjects",
    subject: null,
    questions: [],
    index: 0,
    selected: null,
    correctCount: 0
  };

  function questionWord(count) {
    if (count === 1) {
      return "pytanie";
    }
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      return "pytania";
    }
    return "pytań";
  }

  function sample(questions, count) {
    const pool = questions.slice();
    const picked = [];
    const total = Math.min(count, pool.length);
    for (let i = 0; i < total; i++) {
      const index = Math.floor(Math.random() * pool.length);
      picked.push(pool.splice(index, 1)[0]);
    }
    return picked;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  function optionButton(label, onClick, className, disabled) {
    const button = el("button", className, label);
    button.type = "button";
    button.disabled = disabled === true;
    if (!button.disabled) {
      button.addEventListener("click", onClick);
    }
    return button;
  }

  function shell(headerLeft, headerRight, header, options, leftControl, rightControl) {
    app.replaceChildren();
    const page = el("div", "page");
    const content = el("div", "content");
    const headerRow = el("div", "header");
    headerRow.append(
      el("div", "header-side", headerLeft || ""),
      el("div", "header-side header-right", headerRight || "")
    );
    const answers = el("div", "answers");
    options.forEach(function (option) {
      answers.append(option);
    });
    const footer = el("div", "footer");
    footer.append(el("div"));
    footer.append(el("div"));
    if (leftControl) {
      footer.firstChild.append(leftControl);
    }
    if (rightControl) {
      footer.lastChild.append(rightControl);
    }
    content.append(headerRow, el("div", "question", header), answers, footer);
    page.append(content);
    app.append(page);
  }

  function renderSubjects() {
    const subjects = window.QUIZ_SUBJECTS || [];
    if (subjects.length === 0) {
      shell("", "", "Wybierz dział", [
        el("p", "empty", "Brak działów. Dodaj plik w folderze dzialy i dopisz go w dzialy.js.")
      ]);
      return;
    }
    const options = subjects.map(function (subject) {
      return optionButton(subject.name, function () {
        state.subject = subject;
        state.screen = "modes";
        render();
      }, "answer answer-active");
    });
    shell("", "", "Wybierz dział", options);
  }

  function renderModes() {
    const total = state.subject.questions.length;
    const quickCount = Math.min(10, total);
    const standardCount = Math.min(30, total);
    const options = [
      optionButton("Szybki test (" + quickCount + ")", function () {
        startTest(sample(state.subject.questions, 10));
      }, "answer answer-active"),
      optionButton("Test " + standardCount + " " + questionWord(standardCount), function () {
        startTest(sample(state.subject.questions, standardCount));
      }, "answer answer-active"),
      optionButton("Cała baza (" + total + ")", function () {
        startTest(state.subject.questions.slice());
      }, "answer answer-active")
    ];
    const back = optionButton("< Powrót", function () {
      state.subject = null;
      state.screen = "subjects";
      render();
    }, "control");
    shell("Dział: " + state.subject.name, "", "Wybierz rodzaj testu", options, back);
  }

  function startTest(questions) {
    state.questions = questions;
    state.index = 0;
    state.selected = null;
    state.correctCount = 0;
    state.screen = "test";
    render();
  }

  function scoreLabel() {
    const answered = state.selected !== null ? state.index + 1 : state.index;
    if (answered === 0) {
      return "";
    }
    return "Wynik: " + Math.round(100 * state.correctCount / answered) + "%";
  }

  function renderQuestion() {
    const question = state.questions[state.index];
    const resolved = state.selected !== null;
    const options = ["a", "b", "c", "d"].map(function (code) {
      let className = "answer";
      if (!resolved) {
        className += " answer-active";
      } else if (code === question.answer) {
        className += " answer-correct";
      } else if (code === state.selected) {
        className += " answer-wrong";
      } else {
        className += " answer-idle";
      }
      return optionButton(question.options[code], function () {
        if (state.selected !== null) {
          return;
        }
        state.selected = code;
        if (code === question.answer) {
          state.correctCount += 1;
        }
        render();
      }, className, resolved);
    });
    const endButton = optionButton("Zakończ", function () {
      state.questions = [];
      state.selected = null;
      state.screen = "modes";
      render();
    }, "control");
    let nextButton;
    if (state.index + 1 < state.questions.length) {
      nextButton = optionButton("Następne >", function () {
        if (state.selected === null) {
          return;
        }
        state.index += 1;
        state.selected = null;
        render();
      }, "control", !resolved);
    }
    shell(
      "Pytanie " + (state.index + 1) + "/" + state.questions.length,
      scoreLabel(),
      question.question,
      options,
      endButton,
      nextButton
    );
  }

  function render() {
    if (state.screen === "subjects") {
      renderSubjects();
    } else if (state.screen === "modes") {
      renderModes();
    } else {
      renderQuestion();
    }
  }

  render();
})();
