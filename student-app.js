(() => {
  const $ = id => document.getElementById(id);
  const weekdays = ["จันทร์","อังคาร","พุธ","พฤหัสบดี","ศุกร์","เสาร์","อาทิตย์"];
  const storageKey = "yupparaj-m1-submissions-v1";
  let records = {};
  try { records = JSON.parse(localStorage.getItem(storageKey) || "{}") || {}; } catch {}
  let week;
  let day;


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

  function savedAnswers(group) {
    return records[week.id]?.[group.id];
  }

  function downloadAnswers(groups) {
    const submissions = groups.flatMap(group => {
      const saved = savedAnswers(group);
      return saved ? [{groupId: group.id, ...saved}] : [];
    });
    const file = {format:"yupparaj-answers-v1",weekId:week.id,submissions};
    const url = URL.createObjectURL(new Blob([JSON.stringify(file,null,2)], {type:"application/json"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "yupparaj-" + week.id + "-" + new Date().toISOString().slice(0,10) + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function renderProgress() {
    const done = week.quizzes.filter(group => savedAnswers(group)?.responses.length === group.questions.length).length;
    $("progress").innerHTML = "<p>บันทึกแล้ว " + done + "/" + week.quizzes.length + " ชุด</p>" +
      (week.quizzes.some(savedAnswers) ? '<button type="button" id="download-saved">ดาวน์โหลดคำตอบที่บันทึกทั้งหมด</button>' : "");
    $("download-saved")?.addEventListener("click", () => downloadAnswers(week.quizzes));
  }

  function renderQuiz(group) {
    const panel = document.createElement("details");
    const count = group.questions.length;
    const levels = [...new Set(group.questions.map(question => question.level))];
    const passages = group.passages?.map(passage =>
      '<details class="reading"><summary>' + escape(passage.title) + "</summary>" +
      lessonMarkup(passage.body) + "</details>").join("") || "";
    const items = group.questions.map((question, index) =>
        '<li><fieldset class="choice-question"><legend>' + escape(question.prompt) + '</legend>' +
        question.choices.map((choice, option) =>
          '<label class="choice-option"><input type="radio" name="q' + index + '" value="' + escape(choice) + '" required>' +
          '<span class="choice-letter" aria-hidden="true">' + ["ก", "ข", "ค", "ง"][option] + '.</span><span>' +
          escape(choice) + '</span></label>').join("") +
          '<div class="answer-review feedback" tabindex="-1" hidden></div></fieldset></li>');
    const sections = levels.map(level => {
      const start = group.questions.findIndex(question => question.level === level);
      const matching = items.filter((_,index) => group.questions[index].level === level);
      return '<section class="practice-level"><h3>ระดับ' + escape(level) + ' · ' + matching.length +
        ' ข้อ</h3><ol start="' + (start+1) + '">' + matching.join("") + '</ol></section>';
    }).join("");
    panel.className = "quiz";
    panel.innerHTML = "<summary>" + escape(group.title) + " · " + count + " ข้อ</summary>" +
      '<p class="status" role="status" tabindex="-1"></p>' +
      '<button type="button" class="jump-wrong" hidden>ไปข้อแรกที่ต้องทบทวน</button>' + passages +
      '<form autocomplete="off">' + sections + '<button class="primary" type="submit">ตรวจคำตอบ</button> ' +
      '<button type="button" class="download-set" hidden>ดาวน์โหลดไฟล์คำตอบชุดนี้</button></form>';
    const form = panel.querySelector("form");
    const fields = [...form.querySelectorAll("fieldset")].map(field => [...field.querySelectorAll('input[type="radio"]')]);
    const reviews = [...form.querySelectorAll(".answer-review")];
    const status = panel.querySelector(".status");
    const download = panel.querySelector(".download-set");
    const jump = panel.querySelector(".jump-wrong");
    let firstWrong;
    function reportResult(responses) {
      const flags = group.questions.map((question,index) => {
        const right = window.studyGrading.correct(responses[index],question.answers,group.subject === "math");
        const review = reviews[index];
        review.hidden = right;
        if (right) {
          review.replaceChildren();
        } else {
          review.innerHTML = '<strong>ข้อนี้ต้องทบทวน</strong><p><strong>คำตอบที่เลือก</strong> ' +
            escape(responses[index]) + '</p><p><strong>คำตอบที่ถูก</strong> ' + escape(question.answers[0]) +
            '</p><ol><li><strong>เริ่มจาก</strong> ' + escape(question.start) +
            '</li><li><strong>ลงมือคิด</strong> ' + escape(question.explanation) +
            '</li><li><strong>ตรวจคำตอบ</strong> ' + escape(question.check) + '</li></ol>';
        }
        return right;
      });
      const levelsScore = levels.map(level => {
        const indices = group.questions.flatMap((question,index) => question.level === level ? [index] : []);
        return level + " " + indices.filter(index => flags[index]).length + "/" + indices.length;
      }).join(" · ");
      status.textContent = "คะแนน " + flags.filter(Boolean).length + "/" + count + " · " + levelsScore;
      firstWrong = reviews[flags.indexOf(false)];
      jump.hidden = !firstWrong;
    }
    jump.addEventListener("click", () => firstWrong?.focus());
    const previous = savedAnswers(group);
    if (previous) {
      let unmatched = 0;
      fields.forEach((field,index) => {
        const saved = previous.responses[index];
        const option = field.find(input => input.value === saved);
        if (option) option.checked = true;
        else if (saved) unmatched++;
      });
      if (!unmatched && previous.responses.length === count) reportResult(previous.responses);
      else status.textContent = "โหลดคำตอบเก่าแล้ว · เลือกข้อที่ยังว่างให้ครบก่อนตรวจอีกครั้ง";
      download.hidden = false;
    }
    form.addEventListener("input", () => {
      status.textContent = "แก้ไขแล้ว เมื่อเลือกครบให้กดตรวจคำตอบอีกครั้ง";
      download.hidden = true;
      jump.hidden = true;
      reviews.forEach(review => { review.hidden = true; });
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const responses = fields.map(field => field.find(input => input.checked)?.value);
      if (responses.some(value => !value)) return;
      (records[week.id] ??= {})[group.id] = {submittedAt:new Date().toISOString(),responses};
      reportResult(responses);
      try { localStorage.setItem(storageKey, JSON.stringify(records)); }
      catch { status.textContent += " · เก็บบนเครื่องไม่ได้ กรุณาดาวน์โหลดคำตอบก่อนปิดหน้า"; }
      download.hidden = false;
      renderProgress();
      status.focus();
    });
    download.addEventListener("click", () => downloadAnswers([group]));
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
