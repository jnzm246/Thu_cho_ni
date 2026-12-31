const $ = (s) => document.querySelector(s);
const SVG = (id, cls = "") => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;

// Tạo phần tử kèm chữ (textContent nên gõ ký tự gì cũng an toàn)
function tao(the, lop, chu) {
  const el = document.createElement(the);
  if (lop) el.className = lop;
  if (chu) el.textContent = chu;
  return el;
}

$("[data-nam]").textContent = NOI_DUNG.nam;
$("[data-nhan]").textContent = NOI_DUNG.nguoiNhan;
$("[data-gui]").textContent = NOI_DUNG.nguoiGui;
document.title = "Bức thư năm " + NOI_DUNG.nam;

/* Hoa và tim rải hai bên */
[[4,6],[88,9],[7,40],[92,48],[3,74],[86,82],[20,92],[72,3]].forEach(([x, y], i) => {
  $("#trang-tri").insertAdjacentHTML("beforeend", SVG(i % 2 ? "tim" : "hoa"));
  const el = $("#trang-tri").lastElementChild;
  const co = i % 2 ? 24 : 40;
  Object.assign(el.style, { left: x + "%", top: y + "%", width: co + "px", height: co + "px", animationDelay: -i + "s" });
});

/* Thẻ kỷ niệm */
const cacThe = NOI_DUNG.kyNiem.map((k) => {
  const the = tao("article", "the");
  const khung = tao("div", "khung");
  const anh = tao("img");
  anh.src = k.anh;
  anh.alt = k.tieuDe;
  khung.append(tao("span", "bang-dinh"), anh);
  const chu = tao("div", "chu");
  chu.append(tao("span", "ngay", k.ngay), tao("h3", "", k.tieuDe), tao("p", "", k.moTa));
  the.append(khung, chu);
  the.insertAdjacentHTML("beforeend", SVG("hoa"));
  $("#san-anh").append(the);
  $("#cham").insertAdjacentHTML("beforeend", SVG("tim"));
  return the;
});

/* Nội dung thư */
const thu = NOI_DUNG.buThu;
[thu.loiChao, ...thu.doanVan, thu.loiKet].forEach((doan, i) => {
  const p = tao("p", "", doan);
  p.style.animationDelay = 0.3 + i * 0.6 + "s";
  $("#noi-dung-thu").append(p);
});
$("#noi-dung-thu").append(tao("p", "chu-ky", NOI_DUNG.nguoiGui));
$("#noi-dung-thu").lastElementChild.style.animationDelay = 0.3 + (thu.doanVan.length + 2) * 0.6 + "s";

/* Điều hướng */
let viTri = 0;

function chuyenMan(id) {
  document.querySelectorAll(".man").forEach((m) => m.classList.toggle("hien", m.id === id));
  window.scrollTo(0, 0);
}

function xemThe(moi, lui = false) {
  const cu = cacThe[viTri];
  cacThe.forEach((t) => (t.className = "the"));
  if (moi !== viTri) cu.className = "the ra" + (lui ? " lui" : "");
  viTri = moi;
  cacThe[viTri].className = "the hien" + (lui ? " lui" : "");
  document.querySelectorAll("#cham svg").forEach((c, i) => c.classList.toggle("chon", i === viTri));
  $("#nut-truoc").disabled = viTri === 0;
  $("#nut-sau").textContent = viTri === cacThe.length - 1 ? "Đọc thư ♥" : "Tiếp →";
}

// Dọn thẻ cũ sau khi bay ra
$("#san-anh").addEventListener("animationend", (e) => {
  if (e.target.classList.contains("ra")) e.target.className = "the";
});

const tiep = () => (viTri < cacThe.length - 1 ? xemThe(viTri + 1) : chuyenMan("man-thu"));
const truoc = () => viTri > 0 && xemThe(viTri - 1, true);

let dangMo = false;
$("#phong-bi").addEventListener("click", () => {
  if (dangMo) return;
  dangMo = true;
  $("#phong-bi").classList.add("mo");
  // tim bay lên khi mở
  for (let i = 0; i < 16; i++) {
    $("#trang-tri").insertAdjacentHTML("beforeend", SVG("tim", "bay"));
    const t = $("#trang-tri").lastElementChild;
    Object.assign(t.style, { left: "50%", top: "50%", width: "22px", height: "20px", animation: "none" });
    t.animate(
      [{ transform: "none", opacity: 1 },
       { transform: `translate(${(Math.random() - 0.5) * 90}vw, ${-Math.random() * 45 - 5}vh) rotate(${Math.random() * 90 - 45}deg)`, opacity: 0 }],
      { duration: 1400 + Math.random() * 700, easing: "ease-out", fill: "forwards" }
    ).onfinish = () => t.remove();
  }
  setTimeout(() => {
    chuyenMan("man-ky-niem");
    if (cacThe.length) { viTri = 0; xemThe(0); } else chuyenMan("man-thu");
  }, 1900);
});

$("#nut-sau").addEventListener("click", tiep);
$("#nut-truoc").addEventListener("click", truoc);
$("#nut-xem-anh").addEventListener("click", () => { chuyenMan("man-ky-niem"); xemThe(0); });
$("#nut-gap").addEventListener("click", () => {
  dangMo = false;
  $("#phong-bi").classList.remove("mo");
  chuyenMan("man-bia");
});

/* Phím mũi tên và vuốt trên điện thoại */
document.addEventListener("keydown", (e) => {
  if (!$("#man-ky-niem").classList.contains("hien")) return;
  if (e.key === "ArrowRight") tiep();
  if (e.key === "ArrowLeft") truoc();
});
let x0 = 0, y0 = 0;
$("#san-anh").addEventListener("touchstart", (e) => ({ clientX: x0, clientY: y0 } = e.touches[0]), { passive: true });
$("#san-anh").addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? tiep() : truoc();
});
