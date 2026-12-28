// Kakaphone card: the shopfront phone of the logo (striped awning over a screen) on an orange block, white type on ink.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const DOMAIN = "kakaphone.com";
const STRIPES = 5;

export const styles = `
*{box-sizing:border-box;margin:0}
body{position:relative;width:1200px;height:630px;overflow:hidden;background:var(--fg);color:var(--primary-fg);font-family:Pelak;font-weight:500}
.block{position:absolute;inset:0 auto 0 0;width:330px;background:var(--accent)}
.phone{position:absolute;left:84px;top:58px;width:470px;height:680px;border-radius:92px;background:var(--surface-raised);padding:14px;box-shadow:0 30px 70px var(--device-ground)}
.screen{position:relative;height:100%;overflow:hidden;border-radius:78px;background:var(--surface-sunken)}
.frame .screen{background:var(--on-scrim)}
.awning{display:flex;height:84px}
.awning i{flex:1;border-radius:0 0 50px 50px;background:var(--accent)}
.awning i:nth-child(even){background:var(--fg)}
.art{position:absolute;object-fit:contain;filter:drop-shadow(0 14px 18px var(--shadow-color))}
.solo .art{left:26px;top:112px;width:390px;height:390px}
.group .art:nth-of-type(1){left:76px;top:92px;width:290px;height:290px}
.group .art:nth-of-type(2){left:10px;top:326px;width:215px;height:215px}
.group .art:nth-of-type(3){left:222px;top:326px;width:215px;height:215px}
.icon{position:absolute;left:101px;top:182px;width:240px;height:240px;color:var(--fg);stroke-width:1.3}
.badge{position:absolute;left:452px;top:420px;display:grid;place-items:center;width:150px;height:150px;border-radius:50%;background:var(--accent);color:var(--accent-fg);border:10px solid var(--fg);font-weight:900;font-size:84px;line-height:1}
.text{position:absolute;right:68px;top:84px;width:500px}
.eyebrow{display:flex;align-items:center;gap:14px;color:var(--accent);font-weight:700;font-size:30px}
.eyebrow::before{content:"";width:16px;height:16px;border-radius:50%;background:currentColor}
h1{margin-top:20px;font-weight:900;font-size:84px;line-height:1.28;text-wrap:balance}
.subtitle{margin-top:18px;font-size:30px;line-height:1.6;color:var(--border)}
.foot{position:absolute;right:68px;bottom:44px;width:500px;display:flex;align-items:center;justify-content:space-between}
.foot img{height:112px}
.foot span{direction:ltr;font-weight:700;font-size:28px}`;

export async function cardHtml({ eyebrow, title, subtitle, icon, badge, frame }, art, dataUri) {
  const pictures = art.map((src) => `<img class="art" src="${src}">`).join("");
  const glyph = icon ? renderToStaticMarkup(createElement(icon, { className: "icon" })) : "";
  const logo = await dataUri("brand-src/lockup-on-dark.svg", "image/svg+xml");
  return `<div class="block"></div>
<div class="phone ${frame ? "frame" : art.length > 1 ? "group" : "solo"}"><div class="screen"><div class="awning">${"<i></i>".repeat(STRIPES)}</div>${pictures}${glyph}</div></div>
${badge ? `<div class="badge">${badge}</div>` : ""}
<div class="text"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="subtitle">${subtitle}</p></div>
<div class="foot"><img src="${logo}"><span>${DOMAIN}</span></div>`;
}
