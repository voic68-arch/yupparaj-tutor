(() => {
  function normalize(value) {
    return value.normalize("NFKC").toLowerCase()
      .replace(/[๐-๙]/g, digit => String(digit.charCodeAt(0) - 0x0e50))
      .replace(/[’‘]/g, "'").replace(/−/g, "-")
      .replace(/[.!?。]+$/g, "").replace(/\s+/g, " ").trim();
  }

  function number(value) {
    const cleaned = value.replace(/(?:บาท|แก้ว|ของเล่ม)\s*$/, "").trim();
    if (/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$|^[+-]?\.\d+$/.test(cleaned)) {
      return Number(cleaned.replaceAll(",", ""));
    }
    const fraction = cleaned.match(/^([+-]?)\s*(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/);
    if (!fraction || Number(fraction[4]) === 0) return NaN;
    const [, sign, whole, top, bottom] = fraction;
    return (sign === "-" ? -1 : 1) * (Number(whole || 0) + Number(top) / Number(bottom));
  }

  function correct(response, answers, numeric) {
    const actual = normalize(response.trim());
    return answers.some(answer => {
      const expected = normalize(answer);
      if (actual === expected) return true;
      return numeric && number(actual) === number(expected);
    });
  }

  window.studyGrading = { correct };
})();
