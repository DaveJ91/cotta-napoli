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

function drawFlame(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1.6) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#C8452D";
  const outer = new Path2D(
    "M16.6 2.5c.6 3.6-.6 5.6-2.4 7.6-1.9 2.1-4.4 4.2-4.4 8.3 0 5.3 3.6 9.1 8.2 9.1s8.2-3.6 8.2-8.6c0-3.6-1.8-6.1-3.7-8.3-.3 1.9-1.1 3.2-2.4 4.1.6-4.4-.6-8.6-3.5-12.2Z",
  );
  ctx.fill(outer);
  ctx.fillStyle = "#F2B544";
  const inner = new Path2D(
    "M17.4 14.2c.3 2-.4 3.2-1.4 4.3-.9 1-1.8 2-1.8 3.6 0 2.3 1.6 3.9 3.6 3.9s3.6-1.6 3.6-3.8c0-1.7-.9-2.9-1.8-3.9-.2.9-.6 1.5-1.2 1.9.3-2-.1-4-1-6Z",
  );
  ctx.fill(inner);
  ctx.strokeStyle = "#8A3B22";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(6.5, 28.6);
  ctx.lineTo(25.5, 28.6);
  ctx.stroke();
  ctx.restore();
}

function drawCardPanel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius = 32) {
  ctx.save();
  ctx.shadowColor = "rgba(146, 116, 82, 0.24)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetX = 8;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = "#EFE7DA";
  roundRect(ctx, x, y, w, h, radius);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "rgba(120, 92, 62, 0.14)";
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

  const serif = '"Fraunces", "Iowan Old Style", Georgia, serif';
  const sans = '"DM Sans", "Helvetica Neue", Arial, sans-serif';

  // Background travertine fill
  ctx.fillStyle = "#EAE1D3";
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative border
  ctx.strokeStyle = "rgba(120, 92, 62, 0.16)";
  ctx.lineWidth = 2;
  roundRect(ctx, 36, 36, W - 72, H - 72, 44);
  ctx.stroke();

  // Header
  drawFlame(ctx, 84, 76, 1.9);
  ctx.fillStyle = "#2B231C";
  ctx.font = "600 62px " + serif;
  ctx.fillText("Cotta", 156, 128);

  ctx.fillStyle = "#8C2F20";
  ctx.font = "700 22px " + sans;
  ctx.fillText(guest ? "NAPOLI 2027 · GUEST TASTE CARD" : "NAPOLI 2027 · COUPLE MATCH CARD", 158, 162);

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

  ctx.fillStyle = "#2B231C";
  ctx.font = "600 32px " + serif;
  ctx.fillText(guest ? "Margherita yes rate" : "Crust agreement", 448, 286);

  ctx.fillStyle = "#655749";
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
    ctx.fillStyle = "#E3D8C7";
    roundRect(ctx, px, 412, tw, 48, 24);
    ctx.fill();
    ctx.fillStyle = "#2B231C";
    ctx.fillText(label, px + 20, 444);
    px += tw + 16;
  }

  // Top 3 Shortlist panel
  drawCardPanel(ctx, 76, 526, W - 152, 430, 36);
  ctx.fillStyle = "#7E5A12";
  ctx.font = "700 21px " + sans;
  ctx.fillText(guest ? "TOP PICKS" : "TOP MUTUAL MATCHES", 120, 582);

  ctx.fillStyle = "#2B231C";
  ctx.font = "600 38px " + serif;
  ctx.fillText(guest ? "Your Napoli shortlist" : "Where you are eating first", 120, 628);

  if (topList.length === 0) {
    ctx.fillStyle = "#655749";
    ctx.font = "italic 28px " + serif;
    ctx.fillText("No matches yet. Get back in the oven.", 120, 740);
  } else {
    topList.forEach((row, idx) => {
      const ry = 674 + idx * 88;
      ctx.fillStyle = "#E3D8C7";
      roundRect(ctx, 116, ry, W - 232, 72, 22);
      ctx.fill();

      ctx.fillStyle = "#A93A28";
      ctx.font = "600 30px " + serif;
      ctx.fillText("#" + (idx + 1), 140, ry + 47);

      ctx.fillStyle = "#2B231C";
      ctx.font = "600 28px " + serif;
      ctx.fillText(row.pizza.pizzeria, 200, ry + 36);

      ctx.fillStyle = "#655749";
      ctx.font = "500 20px " + sans;
      ctx.fillText(row.pizza.neighbourhood + " · " + row.pizza.style, 200, ry + 61);

      const badge =
        row.tier === "double" ? "485°C Double" : row.tier === "super" ? "Super Match" : guest ? "Your Pick" : "Both Yes";
      ctx.font = "700 18px " + sans;
      const bw = ctx.measureText(badge).width + 28;
      ctx.fillStyle = row.tier === "double" || row.tier === "super" ? "#C8973F" : "#2F6840";
      roundRect(ctx, W - 134 - bw, ry + 18, bw, 36, 18);
      ctx.fill();
      ctx.fillStyle = "#FFF9F0";
      ctx.fillText(badge, W - 134 - bw + 14, ry + 42);
    });
  }

  // Roast / verdict panel
  drawCardPanel(ctx, 76, 988, W - 152, 232, 36);
  const roasts = profileRoasts(swipes);
  ctx.fillStyle = "#8C2F20";
  ctx.font = "700 21px " + sans;
  ctx.fillText("HONEST ASSESSMENT", 120, 1042);

  if (guest) {
    ctx.fillStyle = "#2B231C";
    ctx.font = "600 34px " + serif;
    ctx.fillText(solo.passRate !== null && solo.passRate >= 50 ? "High-standards crust critic" : "Certified carb optimist", 120, 1094);
    ctx.fillStyle = "#655749";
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
    ctx.fillStyle = "#2B231C";
    ctx.font = "600 34px " + serif;
    ctx.fillText(roasts[0].title + ": " + roasts[0].headline, 120, 1092);
    ctx.fillStyle = "#655749";
    ctx.font = "500 23px " + sans;
    drawWrappedText(ctx, roasts[0].detail + " " + roasts[1].headline + ".", 120, 1134, W - 240, 32, 2);
  }

  // Footer
  ctx.fillStyle = "#655749";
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
