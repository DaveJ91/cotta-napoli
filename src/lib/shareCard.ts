import { compareUsers, profileRoasts, rankMatches, soloAnalytics, userSwipes } from "./analysis";
import type { SwipeMap, UserId } from "./store";

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3,
): number {
  const words = text.split(/\s+/);
  let line = "";
  let cy = y;
  let count = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + " " + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      count += 1;
      if (count >= maxLines) {
        ctx.fillText(line + "...", x, cy);
        return cy + lineHeight;
      }
      ctx.fillText(line, x, cy);
      line = words[i];
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, cy);
    cy += lineHeight;
  }
  return cy;
}

function drawFlame(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1.15) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Pillowy Farina Tipo 00 ivory porcelain tile
  ctx.save();
  ctx.shadowColor = "rgba(138, 124, 106, 0.24)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = "#F6F2EB";
  roundRect(ctx, 0, 0, 64, 64, 18);
  ctx.fill();
  ctx.restore();

  const grad = ctx.createLinearGradient(16, 8, 48, 56);
  grad.addColorStop(0, "#D65D3B");
  grad.addColorStop(1, "#B54125");
  ctx.strokeStyle = grad;
  ctx.lineWidth = 4.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const outerFlame = new Path2D(
    "M29.2 51.6C21.1 50.3 15.5 43.7 15.5 35.6C15.5 28.4 19.8 23.6 24.4 18.8C27.2 15.8 29.8 12.6 31.1 8.5C35.2 12.4 37.6 17.8 37.4 23.3C39.6 21.8 41.3 19.6 42.1 17.1C45.9 21.6 48.5 27.6 48.5 34.8C48.5 43.3 42.9 50.2 34.8 51.6",
  );
  const innerHeart = new Path2D(
    "M29.2 51.6C25.3 48.2 22.8 44.3 22.8 40.3C22.8 36.8 25.4 34.4 28.4 34.4C30.4 34.4 31.4 35.5 32 36.8C32.6 35.5 33.6 34.4 35.6 34.4C38.6 34.4 41.2 36.8 41.2 40.3C41.2 44.3 38.7 48.2 34.8 51.6",
  );
  ctx.stroke(outerFlame);
  ctx.stroke(innerHeart);
  ctx.restore();
}

function drawCardPanel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius = 32) {
  ctx.save();
  ctx.shadowColor = "rgba(138, 124, 106, 0.20)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetX = 8;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = "#F6F2EB";
  roundRect(ctx, x, y, w, h, radius);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "rgba(138, 124, 106, 0.12)";
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, radius);
  ctx.stroke();
  ctx.restore();
}

export async function shareMatchCard(swipes: SwipeMap, guest: boolean, viewer: UserId): Promise<"shared" | "downloaded"> {
  try {
    await document.fonts?.ready;
  } catch {
    /* ignore font readiness failure */
  }

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  const serif = '"Newsreader", "Big Caslon", Baskerville, Georgia, serif';
  const sans = '"Outfit", "Avenir Next", "Helvetica Neue", Arial, sans-serif';

  // Background Farina Tipo 00 flour-ivory ceramic fill
  ctx.fillStyle = "#EFEAE1";
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative border
  ctx.strokeStyle = "rgba(138, 124, 106, 0.14)";
  ctx.lineWidth = 2;
  roundRect(ctx, 36, 36, W - 72, H - 72, 44);
  ctx.stroke();

  // Header
  drawFlame(ctx, 78, 80, 1.35);
  ctx.fillStyle = "#2B211C";
  ctx.font = "italic 600 72px " + serif;
  ctx.fillText("cotta.", 180, 134);

  ctx.fillStyle = "#8A2D1E";
  ctx.font = "700 21px " + sans;
  ctx.fillText(guest ? "NAPOLI 2027 · GUEST TASTE CARD" : "NAPOLI 2027 · COUPLE MATCH CARD", 182, 166);

  const cmp = compareUsers(swipes);
  const solo = soloAnalytics(guest ? Object.values(swipes) : userSwipes(swipes, viewer));
  const ranked = rankMatches(swipes);
  const mutual = [...ranked.double, ...ranked.super, ...ranked.both];
  const topList = guest
    ? Object.values(swipes)
        .filter((s) => s.decision === "right" || s.decision === "up")
        .sort((a, b) => (b.decision === "up" ? 1 : 0) - (a.decision === "up" ? 1 : 0))
        .slice(0, 3)
        .map((s) => {
          const row = ranked.double.concat(ranked.super, ranked.both, ranked.onesided).find((r) => r.pizza.id === s.pizzaId);
          return row;
        })
        .filter((r): r is NonNullable<typeof r> => !!r)
    : mutual.slice(0, 3);

  // Hero stat panel
  drawCardPanel(ctx, 76, 204, W - 152, 290, 36);

  const heroNum = guest
    ? solo.yesRate === null
      ? "-"
      : solo.yesRate + "%"
    : cmp.pct === null
      ? "-"
      : cmp.pct + "%";

  ctx.fillStyle = "#A93A28";
  ctx.font = "600 132px " + serif;
  ctx.fillText(heroNum, 120, 356);

  ctx.fillStyle = "#2B211C";
  ctx.font = "600 34px " + serif;
  ctx.fillText(guest ? "Margherita yes rate" : "Crust agreement", 448, 286);

  ctx.fillStyle = "#6A5E56";
  ctx.font = "500 24px " + sans;
  const heroSub = guest
    ? solo.count + " Margheritas swiped · avg look " + (solo.avgDwell ? (solo.avgDwell / 1000).toFixed(1) + "s" : "-")
    : cmp.bothSeen
      ? "Agreed on " + cmp.agree + " of " + cmp.bothSeen + " shared swipes"
      : "Swipe the same Margheritas to unlock agreement";
  drawWrappedText(ctx, heroSub, 448, 330, 500, 34, 2);

  // Compact sub-pills inside hero
  const pills = guest
    ? [
        "Swiped: " + solo.count,
        "Must eats: " + solo.mustCount + "/3",
        "Pass rate: " + (solo.passRate === null ? "-" : solo.passRate + "%"),
      ]
    : [
        "David: " + (cmp.david.yesRate === null ? "-" : cmp.david.yesRate + "% yes"),
        "Ale: " + (cmp.ale.yesRate === null ? "-" : cmp.ale.yesRate + "% yes"),
        "Pickier: " + cmp.pickier,
      ];

  let px = 120;
  for (const label of pills) {
    ctx.font = "600 21px " + sans;
    const tw = ctx.measureText(label).width + 40;
    ctx.fillStyle = "#E5DED2";
    roundRect(ctx, px, 412, tw, 48, 24);
    ctx.fill();
    ctx.fillStyle = "#2B211C";
    ctx.fillText(label, px + 20, 444);
    px += tw + 16;
  }

  // Top 3 Shortlist panel
  drawCardPanel(ctx, 76, 526, W - 152, 430, 36);
  ctx.fillStyle = "#8A5D16";
  ctx.font = "700 21px " + sans;
  ctx.fillText(guest ? "TOP PICKS" : "TOP MUTUAL MATCHES", 120, 582);

  ctx.fillStyle = "#2E1F1A";
  ctx.font = "700 42px " + serif;
  ctx.fillText(guest ? "Your Napoli shortlist" : "Where you are eating first", 120, 628);

  if (topList.length === 0) {
    ctx.fillStyle = "#6F554A";
    ctx.font = "italic 30px " + serif;
    ctx.fillText("No matches yet. Get back in the oven.", 120, 740);
  } else {
    topList.forEach((row, idx) => {
      const ry = 674 + idx * 88;
      ctx.fillStyle = "#E5DED2";
      roundRect(ctx, 116, ry, W - 232, 72, 22);
      ctx.fill();

      ctx.fillStyle = "#A93A28";
      ctx.font = "600 30px " + serif;
      ctx.fillText("#" + (idx + 1), 140, ry + 47);

      ctx.fillStyle = "#2B211C";
      ctx.font = "600 28px " + serif;
      ctx.fillText(row.pizza.pizzeria, 200, ry + 36);

      ctx.fillStyle = "#6A5E56";
      ctx.font = "500 20px " + sans;
      ctx.fillText(row.pizza.neighbourhood + " · " + row.pizza.style, 200, ry + 61);

      const badge =
        row.tier === "double" ? "485°C Double" : row.tier === "super" ? "Super Match" : guest ? "Your Pick" : "Both Yes";
      ctx.font = "700 18px " + sans;
      const bw = ctx.measureText(badge).width + 28;
      ctx.fillStyle = row.tier === "double" || row.tier === "super" ? "#C4923B" : "#2F6840";
      roundRect(ctx, W - 134 - bw, ry + 18, bw, 36, 18);
      ctx.fill();
      ctx.fillStyle = "#FFF9F4";
      ctx.fillText(badge, W - 134 - bw + 14, ry + 42);
    });
  }

  // Roast / verdict panel
  drawCardPanel(ctx, 76, 988, W - 152, 232, 36);
  const roasts = profileRoasts(swipes);
  ctx.fillStyle = "#96341C";
  ctx.font = "700 21px " + sans;
  ctx.fillText("HONEST ASSESSMENT", 120, 1042);

  if (guest) {
    ctx.fillStyle = "#2E1F1A";
    ctx.font = "700 36px " + serif;
    ctx.fillText(solo.passRate !== null && solo.passRate >= 50 ? "High-standards crust critic" : "Certified carb optimist", 120, 1094);
    ctx.fillStyle = "#6F554A";
    ctx.font = "500 24px " + sans;
    drawWrappedText(
      ctx,
      "Swiped " + solo.count + " blind Margheritas with a " + (solo.yesRate ?? 0) + "% yes rate.",
      120,
      1138,
      W - 240,
      34,
      2,
    );
  } else {
    ctx.fillStyle = "#2E1F1A";
    ctx.font = "700 36px " + serif;
    ctx.fillText(roasts[0].title + ": " + roasts[0].headline, 120, 1092);
    ctx.fillStyle = "#6F554A";
    ctx.font = "500 23px " + sans;
    drawWrappedText(ctx, roasts[0].detail + " " + roasts[1].headline + ".", 120, 1134, W - 240, 32, 2);
  }

  // Footer
  ctx.fillStyle = "#6F554A";
  ctx.font = "600 22px " + sans;
  ctx.textAlign = "center";
  ctx.fillText("Certified Neapolitan Forno Porno · davej91.github.io/cotta-napoli", W / 2, 1280);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode PNG"))), "image/png");
  });

  const filename = "cotta-match-card-" + new Date().toISOString().slice(0, 10) + ".png";
  const file = new File([blob], filename, { type: "image/png" });

  try {
    if (navigator.canShare?.({ files: [file] }) && navigator.share) {
      await navigator.share({
        title: "Cotta · Napoli 2027 Match Card",
        files: [file],
      });
      return "shared";
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return "shared";
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  return "downloaded";
}
