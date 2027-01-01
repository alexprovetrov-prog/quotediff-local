(function(root) {
  "use strict";
  function calculate(input) {
    const keys = ["quantity","unitCost","shipping","other","price","feePct","targetPct"];
    for (const k of keys) {
      if (typeof input[k] !== "number" || !Number.isFinite(input[k]) || input[k] < 0)
        throw new Error("Некорректное значение: " + k);
    }
    const {quantity,unitCost,shipping,other,price,feePct,targetPct} = input;
    if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Количество должно быть целым и больше нуля");
    if (feePct >= 100 || feePct + targetPct >= 100) throw new Error("Сумма комиссии и целевой маржи должна быть меньше 100%");
    const cost = quantity * unitCost + shipping + other;
    const revenue = quantity * price;
    const fee = revenue * feePct / 100;
    const profit = revenue - fee - cost;
    const minimumPrice = Math.ceil((cost / quantity / (1 - (feePct + targetPct)/100)) * 100 - 1e-9) / 100;
    return {cost,revenue,fee,profit,marginPct:revenue ? profit/revenue*100 : null,minimumPrice};
  }
  if (typeof module !== "undefined" && module.exports) module.exports = {calculate};
  else root.MarginCalculator = {calculate};
})(globalThis);
