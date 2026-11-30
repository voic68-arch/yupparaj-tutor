(() => {
  function figure(title, content, caption) {
    return '<figure class="lesson-figure"><figcaption><strong>' + title + '</strong></figcaption>' +
      content + '<p>' + caption + '</p></figure>';
  }

  function flow(items) {
    return '<ol class="diagram-flow">' + items.map(([label, detail]) =>
      '<li><strong>' + label + '</strong><span>' + detail + '</span></li>').join("") + '</ol>';
  }

  function cards(items) {
    return '<ul class="diagram-cards">' + items.map(([label, detail]) =>
      '<li><strong>' + label + '</strong><span>' + detail + '</span></li>').join("") + '</ul>';
  }

  function fractionBar(label, count, filled) {
    const cells = Array.from({length:count}, (_, i) => '<span' + (i < filled ? ' class="filled"' : "") + '></span>').join("");
    return '<div class="fraction-row"><strong>' + label + '</strong><div class="fraction-bar" aria-hidden="true">' + cells + '</div></div>';
  }

  const visuals = {
    decimals: figure("เส้นจำนวนจาก 0.70 ถึง 0.80",
      '<div class="number-line" aria-hidden="true"><span class="point" style="--x:5%">0.705</span>' +
      '<span class="point" style="--x:50%">0.750</span><span class="left-end">0.70</span><span class="right-end">0.80</span></div>',
      "0.705 อยู่ทางซ้ายของ 0.750 บนเส้นจำนวน จึงมีค่าน้อยกว่า"),
    operations: figure("ลำดับการคำนวณ",
      flow([["วงเล็บ","(4 + 2)"],["ยกกำลัง","เช่น 3²"],["คูณและหาร","ไล่จากซ้ายไปขวา"],["บวกและลบ","ไล่จากซ้ายไปขวา"]]),
      "ทำตามลำดับนี้ทีละขั้น ถ้าไม่มีเครื่องหมายในขั้นนั้น ให้ข้ามไปขั้นถัดไป"),
    sentence: figure("แยกส่วนประโยค She reads books.",
      flow([["She","ประธาน · ใครอ่าน"],["reads","กริยา · ทำอะไร"],["books","กรรม · อ่านอะไร"]]),
      "วิธีแยกคำคือหาการกระทำก่อน แล้วถามว่าใครทำและทำกับอะไร"),
    cells: figure("เปรียบเทียบเซลล์พืชและเซลล์สัตว์",
      '<div class="cell-grid"><div><strong>เซลล์พืชสีเขียว</strong><div class="cell plant-cell" aria-hidden="true">' +
      '<i class="nucleus">น</i><i class="vacuole">ว</i><i class="chloroplast c1">ค</i><i class="chloroplast c2">ค</i></div>' +
      '<p>กรอบเขียวคือผนังเซลล์ เส้นด้านในคือเยื่อหุ้มเซลล์</p></div>' +
      '<div><strong>เซลล์สัตว์</strong><div class="cell animal-cell" aria-hidden="true"><i class="nucleus">น</i></div>' +
      '<p>มีเยื่อหุ้มเซลล์ล้อมไซโทพลาซึม ไม่มีผนังเซลล์</p></div></div>' +
      '<p><strong>น</strong> นิวเคลียส · <strong>ว</strong> แวคิวโอลขนาดใหญ่ · <strong>ค</strong> คลอโรพลาสต์</p>',
      "ภาพย่อแสดงตำแหน่งโดยประมาณ เซลล์จริงมีรูปร่างหลากหลาย และเซลล์พืชบางชนิดไม่มีคลอโรพลาสต์"),
    plant: figure("ทางเดินของน้ำในต้นพืช",
      '<div class="plant-diagram" aria-hidden="true"><div class="plant-leaves"></div><div class="plant-stem"></div><div class="plant-roots"></div></div>' +
      flow([["ราก","รับน้ำและแร่ธาตุจากดิน"],["ลำต้น","ลำเลียงน้ำขึ้นไป"],["ใบ","ใช้น้ำส่วนหนึ่งสร้างน้ำตาล"]]),
      "อ่านลูกศรจากรากไปใบ ลำต้นยังพยุงใบ ดอก และผล"),
    fractions: figure("พื้นที่ระบายเท่ากัน แม้จำนวนช่องต่างกัน",
      fractionBar("1 ใน 2", 2, 1) + fractionBar("3 ใน 6", 6, 3),
      "แท่งสองอันยาวเท่ากันและระบายครึ่งแท่งทั้งคู่ จึงได้ 1/2 = 3/6"),
    present: figure("กริยาตัวเดียวในสามรูปประโยค",
      cards([["บอกเล่า","Ben goes to school."],["ปฏิเสธ","Ben doesn't go to school."],["คำถาม","Does Ben go to school?"]]),
      "เมื่อมี does หรือ doesn't กริยาหลักกลับเป็น go"),
    multiply: figure("มอง 1/2 × 3/4 เป็นครึ่งหนึ่งของ 3/4",
      fractionBar("เริ่มจาก 3/4", 4, 3) + fractionBar("เอาครึ่งเดียว", 8, 3),
      "แบ่งช่องเดิมทุกช่องเป็นสองช่อง จาก 3/4 ได้ 6/8 ครึ่งหนึ่งของพื้นที่ระบายคือ 3/8"),
    photosynthesis: figure("วัตถุดิบและผลผลิตของการสังเคราะห์ด้วยแสง",
      flow([["เข้าสู่ใบ","น้ำจากรากและคาร์บอนไดออกไซด์จากอากาศ"],["ในใบสีเขียว","คลอโรฟิลล์รับพลังงานแสง"],["ผลผลิต","น้ำตาลและออกซิเจน"]]),
      "พืชใช้น้ำตาลเป็นแหล่งอาหารและปล่อยออกซิเจนออกสู่บรรยากาศ"),
    experiment: figure("แยกตัวแปรจากการทดลองปลูกถั่ว",
      cards([["สิ่งที่เปลี่ยน","ต้น A ได้รับแสง · ต้น B ไม่ได้รับแสง"],["สิ่งที่วัด","วัดความสูงหลังผ่านไป 7 วัน"],["สิ่งที่ทำให้เหมือนกัน","ชนิดถั่ว ปริมาณน้ำ ดิน และจำนวนวัน"]]),
      "ผลที่วัดจะตีความได้ง่ายขึ้นเมื่อเปลี่ยนเฉพาะปัจจัยที่ต้องการศึกษา"),
    reading: figure("จากคำถามไปหาหลักฐานในเรื่อง",
      flow([["How?","ถามวิธีเดินทาง"],["by bus","คำใบ้ในประโยค I go to school by bus."],["ตอบ By bus.","ตรงกับสิ่งที่คำถามต้องการ"]]),
      "ใช้หลักเดียวกันกับ Who เพื่อหาคน และ Where เพื่อหาสถานที่"),
    thai: figure("ดูหน้าที่ของคำในประโยค “นกบินเร็ว”",
      flow([["นก","เรียกชื่อสัตว์ · คำนาม"],["บิน","บอกการกระทำ · คำกริยา"],["เร็ว","ขยายว่าอย่างไร · คำวิเศษณ์"]]),
      "อ่านทั้งประโยคก่อนตัดสินชนิดของคำ โดยดูว่าคำนั้นทำหน้าที่อะไร"),
    truths: figure("อริยสัจ 4 ในสี่คำถาม",
      flow([["ทุกข์","อะไรคือทุกข์"],["สมุทัย","อะไรเป็นเหตุแห่งทุกข์"],["นิโรธ","ความดับทุกข์คืออะไร"],["มรรค","ปฏิบัติอย่างไรจึงนำไปสู่ความดับทุกข์"]]),
      "ใช้คำถามสั้น ๆ ช่วยเชื่อมชื่อแต่ละข้อกับความหมาย")
  };

  window.studyVisuals = visuals;
})();
