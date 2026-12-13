/* 教学元件：价格和功耗是演示数据，不是购买建议。 */
(function () {
  "use strict";
  const parts = {
    cpu: { label: "处理器", items: [
      ["i3", "入门酷睿 · 4 核", "LGA1700 / 有核显", 650, { socket:"LGA1700", igpu:true, watts:90 }],
      ["am4", "主流锐龙 · 6 核", "AM4 / 无核显", 750, { socket:"AM4", watts:90 }],
      ["am5", "新平台锐龙 · 8 核", "AM5 / 有核显", 1600, { socket:"AM5", igpu:true, watts:145 }]
    ]},
    board: { label: "主板", items: [
      ["b4", "AM4 小板", "AM4 / DDR4 / mATX", 450, { socket:"AM4", ddr:"DDR4", form:"mATX", nvme:true }],
      ["b5", "AM5 大板", "AM5 / DDR5 / ATX", 1050, { socket:"AM5", ddr:"DDR5", form:"ATX", nvme:true }],
      ["bl", "LGA1700 小板", "LGA1700 / DDR4 / mATX", 550, { socket:"LGA1700", ddr:"DDR4", form:"mATX", nvme:true }],
      ["bl5", "LGA1700 大板", "LGA1700 / DDR5 / ATX", 950, { socket:"LGA1700", ddr:"DDR5", form:"ATX", nvme:true }]
    ]},
    cooler: { label: "散热器", items: [
      ["low", "下压散热器", "AM4、LGA1700 / 高 68 mm", 70, { sockets:["AM4","LGA1700"], height:68 }],
      ["tower", "单塔风冷", "AM4、AM5、LGA1700 / 高 150 mm", 130, { sockets:["AM4","AM5","LGA1700"], height:150 }],
      ["dual", "双塔风冷", "AM4、AM5、LGA1700 / 高 165 mm", 230, { sockets:["AM4","AM5","LGA1700"], height:165 }]
    ]},
    ram: { label: "内存", items: [
      ["d4", "DDR4 16 GB", "2 × 8 GB", 240, { ddr:"DDR4" }],
      ["d4x", "DDR4 32 GB", "2 × 16 GB", 410, { ddr:"DDR4" }],
      ["d5", "DDR5 32 GB", "2 × 16 GB", 620, { ddr:"DDR5" }]
    ]},
    gpu: { label: "显卡", items: [
      ["skip", "不装独显", "需要处理器自带核显", 0, { none:true, watts:0, plugs:0 }],
      ["mid", "中端双风扇独显", "长 245 mm / 1 × PCIe 8 针", 2000, { length:245, watts:150, plugs:1 }],
      ["high", "高功耗三风扇独显", "长 330 mm / 3 × PCIe 8 针", 4500, { length:330, watts:320, plugs:3 }]
    ]},
    ssd: { label: "硬盘", items: [
      ["sata", "SATA 固态 500 GB", "2.5 英寸", 220, {}],
      ["n1", "NVMe 固态 1 TB", "M.2 2280 / PCIe", 430, { nvme:true }],
      ["n2", "NVMe 固态 2 TB", "M.2 2280 / PCIe", 760, { nvme:true }]
    ]},
    psu: { label: "电源", items: [
      ["sfx", "SFX 350 W", "无 PCIe 8 针", 280, { watts:350, plugs:0, form:"SFX" }],
      ["450", "ATX 450 W", "1 × PCIe 8 针", 260, { watts:450, plugs:1, form:"ATX" }],
      ["650", "ATX 650 W", "2 × PCIe 8 针", 430, { watts:650, plugs:2, form:"ATX" }],
      ["850", "ATX 850 W", "3 × PCIe 8 针", 690, { watts:850, plugs:3, form:"ATX" }]
    ]},
    chassis: { label: "机箱", items: [
      ["small", "紧凑机箱", "mATX / SFX；显卡 ≤ 255 mm；风冷 ≤ 115 mm", 230, { boards:["mATX"], psus:["SFX"], length:255, height:115 }],
      ["medium", "中塔机箱", "ATX、mATX / ATX 电源；显卡 ≤ 315 mm；风冷 ≤ 160 mm", 300, { boards:["ATX","mATX"], psus:["ATX"], length:315, height:160 }],
      ["large", "宽体中塔", "ATX、mATX / ATX 电源；显卡 ≤ 370 mm；风冷 ≤ 175 mm", 450, { boards:["ATX","mATX"], psus:["ATX"], length:370, height:175 }]
    ]}
  };
  const keys = Object.keys(parts);
  const presets = {
    office: { cpu:"i3", board:"bl", cooler:"low", ram:"d4", gpu:"skip", ssd:"sata", psu:"sfx", chassis:"small" },
    game: { cpu:"am4", board:"b4", cooler:"tower", ram:"d4x", gpu:"mid", ssd:"n1", psu:"650", chassis:"medium" },
    video: { cpu:"am5", board:"b5", cooler:"dual", ram:"d5", gpu:"high", ssd:"n2", psu:"850", chassis:"large" }
  };
  const lookup = (key, id) => parts[key].items.find(i => i[0] === id);
  function check(state) {
    const chosen = Object.fromEntries(keys.map(key => [key, lookup(key, state[key])]));
    const [cpu, board, cooler, ram, gpu, ssd, psu, box] = keys.map(key => chosen[key]?.[4]);
    const issues = [];
    const conflict = (condition, slots, text) => { if (condition) issues.push({ slots, text }); };
    conflict(cpu && board && cpu.socket !== board.socket, ["cpu","board"], "处理器插槽是 " + cpu?.socket + "，主板是 " + board?.socket + "。请选同一平台。");
    conflict(ram && board && ram.ddr !== board.ddr, ["ram","board"], "主板只接受 " + board?.ddr + "，不能插入 " + ram?.ddr + " 内存。");
    conflict(cpu && cooler && !cooler.sockets.includes(cpu.socket), ["cpu","cooler"], "这款散热器没有 " + cpu?.socket + " 扣具。");
    conflict(cpu && gpu?.none && !cpu.igpu, ["cpu","gpu"], "这款处理器没有核显。不装独显时，显示器无法靠主板接口输出画面。");
    conflict(board && box && !box.boards.includes(board.form), ["board","chassis"], "机箱装不下 " + board?.form + " 主板。");
    conflict(cooler && box && cooler.height > box.height, ["cooler","chassis"], "散热器高 " + cooler?.height + " mm，超过机箱限高 " + box?.height + " mm。");
    conflict(gpu && !gpu.none && box && gpu.length > box.length, ["gpu","chassis"], "显卡长 " + gpu?.length + " mm，超过机箱限长 " + box?.length + " mm。");
    conflict(ssd?.nvme && board && !board.nvme, ["ssd","board"], "这块主板没有支持 PCIe NVMe 的 M.2 插槽。");
    conflict(psu && box && !box.psus.includes(psu.form), ["psu","chassis"], "机箱不支持 " + psu?.form + " 规格的电源。");
    conflict(psu && gpu && gpu.plugs > psu.plugs, ["psu","gpu"], "显卡需要 " + gpu?.plugs + " 个 PCIe 8 针接口，而电源只有 " + psu?.plugs + " 个。");
    const load = cpu && gpu ? cpu.watts + gpu.watts + 60 : null;
    const target = load === null ? null : Math.ceil(load * 1.3 / 50) * 50;
    conflict(load !== null && psu && psu.watts < load, ["psu"], "电源额定 " + psu?.watts + " W，低于本练习的整机估算负载 " + load + " W。");
    return {
      chosen, issues, load, target,
      warning: load !== null && psu && psu.watts >= load && psu.watts < target ?
        "电源瓦数达到估算负载，但余量偏小；本练习建议至少 " + target + " W。" : "",
      count: keys.filter(k => chosen[k]).length,
      total: keys.reduce((sum, k) => sum + (chosen[k]?.[3] ?? 0), 0)
    };
  }

  if (typeof module === "object" && module.exports) module.exports = { check, keys, parts, presets };
  if (typeof document === "undefined") return;
  const root = document.getElementById("builder");
  if (!root) return;
  const find = (s) => root.querySelector(s);
  const list = find(".build-fields");
  const storageKey = "pc-hardware-guide:builder:v1";
  let state = {};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && typeof saved === "object") state = Object.fromEntries(keys.filter(k => lookup(k, saved[k])).map(k => [k,saved[k]]));
  } catch (_) { /* 本地存储不可用时仍可装机 */ }
  const price = new Intl.NumberFormat("zh-CN");
  function el(tag, text) {
    const item = document.createElement(tag);
    if (text !== undefined) item.textContent = text;
    return item;
  }
  const fields = {};
  for (const key of keys) {
    const field = el("div");
    field.className = "build-field";
    const label = el("label", parts[key].label);
    const select = el("select");
    select.id = label.htmlFor = "build-" + key;
    select.setAttribute("aria-describedby", select.id + "-spec");
    select.add(new Option("请选择" + parts[key].label, ""));
    for (const [id, name] of parts[key].items) select.add(new Option(name, id));
    const spec = el("small");
    spec.id = select.id + "-spec";
    field.append(label, select, spec);
    list.append(field);
    fields[key] = { field, select, spec };
    select.addEventListener("change", () => { state[key] = select.value; render(); });
  }
  const chips = [...root.querySelectorAll("[data-slot]")];
  const examples = [...root.querySelectorAll("[data-preset]")];
  for (const button of chips) button.onclick = () => fields[button.dataset.slot].select.focus();
  for (const button of examples) button.onclick = () => { state = { ...presets[button.dataset.preset] }; render(); };
  find(".build-reset").onclick = () => { state = {}; render(); };
  find(".build-download").onclick = () => {
    const r = check(state);
    const text = [
      "主机研究所 · 模拟装机配置单", "示例价格与功耗仅供练习。", "",
      ...keys.map(k => parts[k].label + "：" + (r.chosen[k] ? r.chosen[k][1] + " / " + r.chosen[k][2] + " / ¥" + price.format(r.chosen[k][3]) : "未选")),
      "", "示例合计：¥" + price.format(r.total), "检查：" + status(r),
      ...r.issues.map(x => x.text), ...(r.warning ? [r.warning] : [])
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff", text], { type:"text/plain;charset=utf-8" }));
    const a = el("a");
    a.href = url;
    a.download = "模拟装机配置单.txt";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  function status(r) {
    if (r.issues.length) return "发现 " + r.issues.length + " 处冲突";
    if (r.count < keys.length) return "待选 " + (keys.length - r.count) + " 项，暂未发现冲突";
    return r.warning ? "基本规格匹配，留意供电" : "所选配件通过基本检查";
  }
  function render() {
    const r = check(state);
    const flagged = new Set(r.issues.flatMap(x => x.slots));
    for (const key of keys) {
      const pick = r.chosen[key];
      const { field, select, spec } = fields[key];
      select.value = pick?.[0] ?? "";
      spec.textContent = pick ? pick[2] + " · ¥" + price.format(pick[3]) : "尚未选择";
      field.classList.toggle("build-conflict", flagged.has(key));
      if (flagged.has(key)) select.setAttribute("aria-invalid", "true");
      else select.removeAttribute("aria-invalid");
    }
    for (const chip of chips) {
      const key = chip.dataset.slot;
      const pick = r.chosen[key];
      chip.dataset.state = flagged.has(key) ? "conflict" : pick?.[4].none ? "skip" : pick ? "ready" : "empty";
      chip.querySelector("small").textContent = flagged.has(key) ? "有冲突" : pick?.[4].none ? "使用核显" : pick ? "已选" : "未选";
    }
    for (const button of examples) button.setAttribute("aria-pressed", String(keys.every(key => state[key] === presets[button.dataset.preset][key])));
    find(".build-total").textContent = "¥" + price.format(r.total);
    find(".build-progress").textContent = r.count + " / " + keys.length + " 项";
    find(".build-meter").value = r.count;
    find(".build-status").textContent = status(r);
    find(".build-status").dataset.state = r.issues.length ? "conflict" : r.warning ? "warning" : r.count === keys.length ? "ready" : "empty";
    const notes = r.issues.map(x => el("li", x.text));
    if (r.warning) notes.push(el("li", r.warning));
    find(".build-issues").replaceChildren(...notes);
    find(".build-power").textContent = r.load === null
      ? "选定处理器和显卡方案后显示功耗估算。"
      : "估算负载 " + r.load + " W · 练习建议电源 ≥ " + r.target + " W（预留约三成余量并向上取整）。";
    find(".build-download").disabled = r.count === 0;
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch (_) {}
  }
  render();
})();
