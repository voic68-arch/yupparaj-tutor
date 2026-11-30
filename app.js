(() => {
  const $ = id => document.getElementById(id);
  const subjects = {math:"คณิตศาสตร์", eng:"ภาษาอังกฤษ", science:"วิทยาศาสตร์", thai:"ภาษาไทย", social:"สังคมศึกษา"};
  const weekdays = ["จันทร์","อังคาร","พุธ","พฤหัสบดี","ศุกร์","เสาร์","อาทิตย์"];
  const storageKey = "yupparaj-m1-progress-v1";
  let records = {};
  try { records = JSON.parse(localStorage.getItem(storageKey) || "{}") || {}; } catch {}
  let week;
  let day;
  let storageWarning = false;

  function escape(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
    })[character]);
  }

  function math(value) {
    return value.replace(/\\frac\s*(?:\{([^{}]+)\}|(\d))(?:\{([^{}]+)\}|(\d))/g,
      (_, top, shortTop, bottom, shortBottom) => {
        const a = top || shortTop;
        const b = bottom || shortBottom;
        return (a.includes("\\") ? "(" + a + ")" : a) + "/" + (b.includes("\\") ? "(" + b + ")" : b);
      })
      .replace(/\\text\{([^{}]*)\}/g, "$1")
      .replace(/\\boxed\{([^{}]*)\}/g, "$1")
      .replace(/\\(times|div|neq|ne|rightarrow|quad|cdot)(?![a-z])/g, (_, token) =>
        ({times:" × ", div:" ÷ ", neq:" ≠ ", ne:" ≠ ", rightarrow:" → ", quad:" ", cdot:" · "})[token]);
  }

  function inline(value) {
    return escape(value.replace(/\\\((.*?)\\\)/g, (_, formula) => math(formula))
      .replace(/\\([!._:*])/g, "$1").replaceAll("&#124;", "|"))
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+?)\*/g, "<em>$1</em>");
  }

  function lessonMarkup(body) {
    const clean = body.replace(/\\\[\s*([\s\S]*?)\s*\\\]/g, (_, formula) =>
      "\n\n§" + math(formula).replace(/\n/g, " ") + "\n\n");
    const blocks = clean.trim().split(/\n\s*\n/);
    return blocks.flatMap(block => {
      const lines = block.trim().split("\n").filter(line => !/^#{2,4} แบบฝึก/.test(line));
      if (!lines.length) return [];
      if (lines[0].startsWith("§")) return '<div class="math">' + escape(lines[0].slice(1)) + "</div>";
      const figure = block.trim().match(/^\[\[figure:([a-z]+)\]\]$/);
      if (figure && Object.hasOwn(window.studyVisuals, figure[1])) return window.studyVisuals[figure[1]];
      const check = block.trim().match(/^\[\[check:(.+)\]\]$/);
      if (check) return '<details class="self-check"><summary>ดูวิธีคิด</summary><p>' + inline(check[1]) + "</p></details>";
      if (lines[0].startsWith("|") && lines.length > 1) {
        const rows = lines.filter(line => !/^\|[\s|:-]+$/.test(line)).map(line =>
          line.trim().slice(1,-1).split("|").map(cell => inline(cell.trim())));
        return '<div class="table-wrap"><table><thead><tr>' + rows[0].map(cell => '<th scope="col">' + cell + "</th>").join("") +
          "</tr></thead><tbody>" + rows.slice(1).map(row => "<tr>" + row.map(cell => "<td>" + cell + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
      }
      if (lines.every(line => /^-\s/.test(line))) return "<ul>" + lines.map(line => "<li>" + inline(line.slice(2)) + "</li>").join("") + "</ul>";
      if (lines.every(line => /^\d+\.\s/.test(line))) return "<ol>" + lines.map(line => "<li>" + inline(line.replace(/^\d+\.\s/, "")) + "</li>").join("") + "</ol>";
      return lines.map(line => {
        const heading = line.match(/^(#{2,4})\s+(.*)/);
        if (heading) {
          const level = Math.min(5, heading[1].length + 1);
          return "<h" + level + ">" + inline(heading[2]) + "</h" + level + ">";
        }
        return /^---+$/.test(line) ? "<hr>" : "<p>" + inline(line) + "</p>";
      });
    }).join("");
  }

  function history(group) {
    return records[week.id]?.[group.id] || [];
  }

  function save(group, attempt) {
    (records[week.id] ??= {});
    const attempts = (records[week.id][group.id] ??= []);
    const existing = attempts.findIndex(item => item.id === attempt.id);
    if (existing < 0) attempts.push(attempt);
    else attempts[existing] = attempt;
    try { localStorage.setItem(storageKey, JSON.stringify(records)); }
    catch { storageWarning = true; }
  }

  function totals(groups) {
    return groups.reduce((result, group) => {
      const last = history(group).at(-1);
      result.available += group.questions.length;
      if (last) {
        result.done++;
        result.score += last.score;
        result.answered += group.questions.length;
      }
      return result;
    }, {available:0, done:0, score:0, answered:0});
  }

  function renderProgress() {
    const groups = week.quizzes;
    const total = totals(groups);
    const percent = total.answered ? Math.floor(total.score * 100 / total.answered) : null;
    const guidance = percent === null ? "เริ่มทำชุดแรกเพื่อดูคะแนน"
      : percent >= 90 ? "พร้อมลองโจทย์ประยุกต์" : percent >= 80 ? "ไปบทต่อไปได้"
      : percent >= 60 ? "ทบทวนข้อที่ผิดและลองทำซ้ำ" : "กลับไปอ่านเนื้อหาและตัวอย่าง";
    const rows = Object.entries(subjects).map(([key, name]) => {
      const part = totals(groups.filter(group => group.subject === key));
      return part.available ? "<li>" + name + " · " + (part.answered ? part.score + "/" + part.answered : "ยังไม่ได้ทำ") +
        " · ทำแล้ว " + part.answered + "/" + part.available + " ข้อ</li>" : "";
    }).join("");
    const daysDone = week.days.filter(item => {
      const sets = groups.filter(group => group.day === item.id);
      return sets.length && sets.every(group => history(group).length);
    }).length;
    $("progress").innerHTML = "<p><strong>ทำแล้ว " + daysDone + "/" + week.days.length + " วัน · " + total.done + "/" + groups.length +
      " ชุด</strong></p><progress aria-label=\"จำนวนชุดที่ส่งแล้ว\" value=\"" + total.done + "\" max=\"" + Math.max(1, groups.length) +
      "\"></progress><p>คะแนนสะสม " + total.score + "/" + total.available +
      " · " + (percent === null ? "" : "เฉพาะข้อที่ทำแล้ว " + total.score + "/" + total.answered + " (" + percent + "%) · ") + guidance +
      "</p><details><summary>คะแนนรายวิชา</summary><ul>" + rows + "</ul></details>" +
      (total.done ? '<button id="download" type="button">ดาวน์โหลดสรุปคะแนน</button>' : "") +
      (storageWarning ? '<p role="alert">เบราว์เซอร์บันทึกคะแนนไม่ได้ ดาวน์โหลดสรุปก่อนปิดหน้านี้</p>' : "");
    $("download")?.addEventListener("click", () => {
      const lines = groups.map(group => {
        const last = history(group).at(-1);
        return "วันที่ " + (week.days.findIndex(item => item.id === group.day) + 1) + " · " + subjects[group.subject] + " · " +
          group.title + " — " + (last ? last.score + "/" + group.questions.length + " (" + history(group).length + " ครั้ง)" : "ยังไม่ได้ทำ");
      });
      const report = [week.label + " · " + week.dates, "ทำแล้ว " + total.done + "/" + groups.length + " ชุด",
        "คะแนนสะสม " + total.score + "/" + total.available, "", ...lines, "",
        $("progress").querySelector("ul").innerText].join("\n");
      const url = URL.createObjectURL(new Blob([report], {type:"text/plain;charset=utf-8"}));
      const link = document.createElement("a");
      link.href = url;
      link.download = "study-scores-" + week.id + ".txt";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  function renderQuiz(group) {
    const panel = document.createElement("details");
    const count = group.questions.length;
    const old = group.previousVersion;
    const oldAttempts = old ? history(old) : [];
    const passages = group.passages?.map(passage =>
      '<details class="reading"><summary>' + escape(passage.title) + "</summary>" +
      lessonMarkup(passage.body) + "</details>").join("") || "";
    panel.className = "quiz";
    panel.innerHTML = "<summary>" + escape(group.title) + " · " + count + " ข้อ</summary>" +
      '<p class="previous"></p><p>เป้าหมาย ' + group.pass + "/" + count + " ข้อ</p>" +
      (oldAttempts.length ? '<details><summary>ประวัติคะแนนชุดเดิม</summary><p>' +
        oldAttempts.map(attempt => attempt.score + "/" + old.count).join(" → ") + "</p></details>" : "") +
      passages +
      '<form autocomplete="off"><p class="status" role="status" tabindex="-1"></p><ol>' + group.questions.map((question, index) =>
        '<li><label>' + escape(question.prompt) + '<input type="text" name="q' + index + '" required pattern=".*\\S.*"></label>' +
        '<div class="feedback" hidden></div></li>').join("") +
      '</ol><button class="primary" type="submit">ตรวจคะแนนและดูเฉลย</button> <button type="reset" hidden>ทำใหม่</button></form>';
    const previous = panel.querySelector(".previous");
    function showHistory() {
      const attempts = history(group);
      previous.textContent = attempts.length ? "คะแนนแต่ละครั้ง (" + attempts.length + " ครั้ง) · " +
        attempts.map(attempt => attempt.score + "/" + count).join(" → ") : "ยังไม่ได้ทำ";
    }
    showHistory();
    const form = panel.querySelector("form");
    const items = [...form.querySelectorAll("li")];
    const submit = form.querySelector('[type="submit"]');
    const reset = form.querySelector('[type="reset"]');
    const status = form.querySelector(".status");
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (submit.hidden) return;
      const attempt = {id:Date.now().toString(36) + "-" + Math.random().toString(36).slice(2), score:0};
      const awarded = items.map((item, index) => window.studyGrading.correct(
        item.querySelector("input").value, group.questions[index].answers, group.subject === "math"));
      function updateScore() {
        attempt.score = awarded.filter(Boolean).length;
        save(group, attempt);
        status.textContent = "ได้ " + attempt.score + "/" + count + " · " +
          (attempt.score >= group.pass ? "ถึงเป้าหมายแล้ว" : "อ่านวิธีคิดแล้วลองอีกครั้ง");
        showHistory();
        renderProgress();
      }
      items.forEach((item, index) => {
        const question = group.questions[index];
        item.querySelector("input").readOnly = true;
        const feedback = item.querySelector(".feedback");
        feedback.hidden = false;
        feedback.innerHTML = "<p><strong>" + (awarded[index] ? "ตรงกับเฉลย" : "ตรวจเทียบกับเฉลย") +
          "</strong></p><p><strong>คำตอบ</strong> " + escape(question.answers[0]) +
          "</p><p><strong>วิธีคิด</strong> " + escape(question.explanation) + "</p>";
        if (!awarded[index]) {
          const label = document.createElement("label");
          const check = document.createElement("input");
          check.type = "checkbox";
          label.append(check, " คำตอบของฉันมีความหมายเดียวกัน");
          check.addEventListener("change", () => { awarded[index] = check.checked; updateScore(); });
          feedback.append(label);
        }
      });
      submit.hidden = true;
      reset.hidden = false;
      updateScore();
      status.focus();
    });
    form.addEventListener("reset", () => {
      items.forEach(item => {
        item.querySelector("input").readOnly = false;
        const feedback = item.querySelector(".feedback");
        feedback.hidden = true;
        feedback.replaceChildren();
      });
      status.textContent = "";
      submit.hidden = false;
      reset.hidden = true;
      items[0]?.querySelector("input").focus();
    });
    return panel;
  }

  function renderDay(focus = false) {
    $("lesson").innerHTML = '<h2 id="lesson-title" tabindex="-1">' + escape(day.title) + "</h2>" +
      lessonMarkup(day.body) + '<a href="#practice">ไปทำแบบฝึกหัด ↓</a>';
    $("quizzes").replaceChildren(...week.quizzes.filter(group => group.day === day.id).map(renderQuiz));
    $("days").replaceChildren(...week.days.map((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "วันที่ " + (index + 1) + (weekdays[index] ? " · " + weekdays[index] : "");
      button.title = item.title;
      button.setAttribute("aria-current", item === day ? "true" : "false");
      button.addEventListener("click", () => { day = item; renderDay(true); });
      return button;
    }));
    if (focus) $("lesson-title").focus();
  }

  function selectWeek() {
    week = window.studyWeeks.find(item => item.id === $("week").value);
    day = week.days[0];
    $("week-meta").textContent = week.theme + " · " + week.dates;
    renderProgress();
    renderDay();
  }

  for (const item of window.studyWeeks) $("week").add(new Option(item.label, item.id));
  $("week").addEventListener("change", selectWeek);
  selectWeek();
})();
