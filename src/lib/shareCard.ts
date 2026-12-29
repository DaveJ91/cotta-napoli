import { intelFor } from "../data/reviews";
import {
  compareUsers,
  profileRoasts,
  rankMatches,
  soloAnalytics,
  userSwipes,
  type Participant,
  type RateRow,
} from "./analysis";
import { classifyArchetype } from "./archetype";
import type { SwipeMap } from "./store";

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

interface CardPalette {
  bg: string;
  surface: string;
  well: string;
  ink: string;
  ink2: string;
  tomato: string;
  tomatoDeep: string;
  basil: string;
  gold: string;
  goldFill: string;
  border: string;
  shadow: string;
}

function paletteFor(dark: boolean): CardPalette {
  if (dark) {
    return {
      bg: "#1B1715",
      surface: "#25201D",
      well: "#171412",
      ink: "#F4EDE4",
      ink2: "#B3A69A",
      tomato: "#E0634D",
      tomatoDeep: "#EE7D68",
      basil: "#4E9F67",
      gold: "#E0AF5B",
      goldFill: "#D19B43",
      border: "rgba(255, 240, 224, 0.08)",
      shadow: "rgba(0, 0, 0, 0.45)",
    };
  }
  return {
    bg: "#EFEAE1",
    surface: "#F6F2EB",
    well: "#E5DED2",
    ink: "#2B211C",
    ink2: "#6A5E56",
    tomato: "#A93A28",
    tomatoDeep: "#8A2D1E",
    basil: "#2F6840",
    gold: "#876018",
    goldFill: "#C4923B",
    border: "rgba(138, 124, 106, 0.14)",
    shadow: "rgba(138, 124, 106, 0.20)",
  };
}

function drawFlame(ctx: CanvasRenderingContext2D, x: number, y: number, pal: CardPalette, scale = 1.25) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.save();
  ctx.shadowColor = pal.shadow;
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = pal.surface;
  roundRect(ctx, 0, 0, 64, 64, 18);
  ctx.fill();
  ctx.restore();

  const grad = ctx.createLinearGradient(16, 8, 48, 56);
  grad.addColorStop(0, "#E06544");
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

function drawCardPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: CardPalette,
  radius = 34,
) {
  ctx.save();
  ctx.shadowColor = pal.shadow;
  ctx.shadowBlur = 24;
  ctx.shadowOffsetX = 8;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = pal.surface;
  roundRect(ctx, x, y, w, h, radius);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, radius);
  ctx.stroke();
  ctx.restore();
}

function topPreference(rows: readonly RateRow[]): { label: string; rate: number } | null {
  const seen = rows.filter((r) => r.seen > 0 && r.rate !== null);
  if (seen.length === 0) return null;
  seen.sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0) || b.seen - a.seen);
  return { label: seen[0].label, rate: seen[0].rate ?? 0 };
}

export async function shareMatchCard({
  swipes,
  me,
  partner,
  dark = false,
}: {
  swipes: SwipeMap;
  me: Participant;
  partner?: Participant | null;
  dark?: boolean;
}): Promise<"shared" | "downloaded"> {
  try {
    await document.fonts?.ready;
  } catch {
    /* ignore font readiness failure */
  }

  const pal = paletteFor(dark);
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  const serif = '"Newsreader", "Big Caslon", Baskerville, Georgia, serif';
  const sans = '"Outfit", "Avenir Next", "Helvetica Neue", Arial, sans-serif';
  const isDuo = Boolean(partner);

  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 2;
  roundRect(ctx, 34, 34, W - 68, H - 68, 44);
  ctx.stroke();

  drawFlame(ctx, 74, 78, pal, 1.35);
  ctx.fillStyle = pal.ink;
  ctx.font = "italic 600 76px " + serif;
  ctx.fillText("cotta.", 178, 136);

  ctx.fillStyle = pal.tomatoDeep;
  ctx.font = "700 21px " + sans;
  ctx.fillText(
    isDuo && partner
      ? ("NAPOLI · " + me.label + " & " + partner.label + " TASTE DNA").toUpperCase()
      : "NAPOLI · MARGHERITA TASTE DNA",
    180,
    168,
  );

  const cmp = partner ? compareUsers(swipes, me, partner) : null;
  const solo = soloAnalytics(userSwipes(swipes, me.id));
  const ranked = rankMatches(swipes, me.id, partner?.id);
  const topList = isDuo
    ? [...ranked.double, ...ranked.super, ...ranked.both].slice(0, 5)
    : [...ranked.super, ...ranked.both].slice(0, 5);

  drawCardPanel(ctx, 72, 208, W - 144, 286, pal, 36);

  const heroNum = !cmp
    ? solo.yesRate === null
      ? "-"
      : solo.yesRate + "%"
    : cmp.pct === null
      ? "-"
      : cmp.pct + "%";

  ctx.fillStyle = pal.tomato;
  ctx.font = "600 132px " + serif;
  ctx.fillText(heroNum, 114, 358);

  ctx.fillStyle = pal.ink;
  ctx.font = "600 34px " + serif;
  ctx.fillText(cmp ? "Crust agreement" : "Margherita yes rate", 442, 288);

  ctx.fillStyle = pal.ink2;
  ctx.font = "500 24px " + sans;
  const heroSub = !cmp
    ? solo.count + " Margheritas swiped · avg look " + (solo.avgDwell ? (solo.avgDwell / 1000).toFixed(1) + "s" : "-")
    : cmp.bothSeen
      ? "Agreed on " + cmp.agree + " of " + cmp.bothSeen + " shared blind swipes"
      : "Swipe the same Margheritas to unlock agreement";
  drawWrappedText(ctx, heroSub, 442, 330, 510, 34, 2);

  const pills = !cmp
    ? [
        "Swiped: " + solo.count,
        "Must eats: " + solo.mustCount + "/3",
        "Pass rate: " + (solo.passRate === null ? "-" : solo.passRate + "%"),
      ]
    : [
        me.label + ": " + (cmp.meStats.yesRate === null ? "-" : cmp.meStats.yesRate + "% yes"),
        cmp.partner.label + ": " + (cmp.partnerStats.yesRate === null ? "-" : cmp.partnerStats.yesRate + "% yes"),
        "Pickier: " + cmp.pickier,
      ];

  let px = 114;
  for (const label of pills) {
    ctx.font = "600 21px " + sans;
    const tw = ctx.measureText(label).width + 38;
    ctx.fillStyle = pal.well;
    roundRect(ctx, px, 412, tw, 48, 24);
    ctx.fill();
    ctx.fillStyle = pal.ink;
    ctx.fillText(label, px + 19, 444);
    px += tw + 14;
  }

  drawCardPanel(ctx, 72, 524, W - 144, 600, pal, 36);
  ctx.fillStyle = pal.gold;
  ctx.font = "700 21px " + sans;
  ctx.fillText(isDuo ? "TOP 5 MUTUAL MATCHES" : "TOP 5 PICKS", 114, 578);

  ctx.fillStyle = pal.ink;
  ctx.font = "600 42px " + serif;
  ctx.fillText(isDuo ? "Where you are eating first" : "Your Napoli shortlist", 114, 626);

  if (topList.length === 0) {
    ctx.fillStyle = pal.ink2;
    ctx.font = "italic 30px " + serif;
    ctx.fillText("No matches yet. Get back in the oven.", 114, 780);
  } else {
    topList.forEach((row, idx) => {
      const ry = 664 + idx * 86;
      ctx.fillStyle = pal.well;
      roundRect(ctx, 112, ry, W - 224, 72, 22);
      ctx.fill();

      ctx.fillStyle = pal.tomato;
      ctx.font = "600 28px " + serif;
      ctx.fillText("#" + (idx + 1), 136, ry + 46);

      ctx.fillStyle = pal.ink;
      ctx.font = "600 26px " + serif;
      ctx.fillText(row.pizza.pizzeria.slice(0, 26), 192, ry + 35);

      const gRating = intelFor(row.pizza.id)?.google?.rating;
      ctx.fillStyle = pal.ink2;
      ctx.font = "500 19px " + sans;
      ctx.fillText(
        row.pizza.neighbourhood + " · " + row.pizza.style + (gRating ? " · ★ " + gRating.toFixed(1) : ""),
        192,
        ry + 60,
      );

      const badge = !isDuo
        ? row.tier === "super"
          ? "485°C Must Eat"
          : "Would Fold"
        : row.tier === "double"
          ? "485°C Double"
          : row.tier === "super"
            ? "Super Match"
            : "Both Yes";
      ctx.font = "700 17px " + sans;
      const bw = ctx.measureText(badge).width + 26;
      ctx.fillStyle = row.tier === "double" || row.tier === "super" ? pal.goldFill : pal.basil;
      roundRect(ctx, W - 130 - bw, ry + 18, bw, 36, 18);
      ctx.fill();
      ctx.fillStyle = "#FCF9F4";
      ctx.fillText(badge, W - 130 - bw + 13, ry + 42);
    });
  }

  drawCardPanel(ctx, 72, 1154, W - 144, 364, pal, 36);
  ctx.fillStyle = pal.basil;
  ctx.font = "700 21px " + sans;
  ctx.fillText("TASTE DNA · OBSERVED PHOTO TRAITS", 114, 1208);

  ctx.fillStyle = pal.ink;
  ctx.font = "600 38px " + serif;
  ctx.fillText("Your ideal Margherita build", 114, 1254);

  const dnaRows = [
    { cat: "Crust style", top: topPreference(solo.styles), color: pal.basil },
    { cat: "Cornicione", top: topPreference(solo.crustHeights), color: pal.goldFill },
    { cat: "Char level", top: topPreference(solo.charLevels), color: pal.tomato },
    { cat: "Centre", top: topPreference(solo.balances), color: pal.basil },
  ];

  dnaRows.forEach((item, idx) => {
    const dy = 1296 + idx * 52;
    ctx.fillStyle = pal.ink2;
    ctx.font = "600 20px " + sans;
    ctx.fillText(item.cat, 114, dy + 24);

    ctx.fillStyle = pal.ink;
    ctx.font = "600 22px " + sans;
    ctx.fillText(item.top ? item.top.label : "Not enough swipes", 276, dy + 24);

    const barX = 560;
    const barW = 290;
    ctx.fillStyle = pal.well;
    roundRect(ctx, barX, dy + 10, barW, 18, 9);
    ctx.fill();

    const pct = item.top ? item.top.rate : 0;
    if (pct > 0) {
      ctx.fillStyle = item.color;
      roundRect(ctx, barX, dy + 10, Math.max(18, (barW * pct) / 100), 18, 9);
      ctx.fill();
    }

    ctx.fillStyle = pal.ink;
    ctx.font = "700 21px " + sans;
    ctx.fillText(item.top ? pct + "%" : "-", barX + barW + 20, dy + 25);
  });

  drawCardPanel(ctx, 72, 1548, W - 144, 240, pal, 36);
  const myArchetype = classifyArchetype(userSwipes(swipes, me.id));
  ctx.fillStyle = pal.tomatoDeep;
  ctx.font = "700 21px " + sans;
  ctx.fillText(
    !partner && myArchetype ? "PIZZA ARCHETYPE · " + myArchetype.italianTag : "HONEST ASSESSMENT",
    114,
    1602,
  );

  if (!partner) {
    ctx.fillStyle = pal.ink;
    ctx.font = "600 36px " + serif;
    ctx.fillText(
      myArchetype
        ? myArchetype.title + " " + myArchetype.gesture
        : solo.passRate !== null && solo.passRate >= 50
          ? "High-standards crust critic"
          : "Certified carb optimist",
      114,
      1654,
    );
    ctx.fillStyle = pal.ink2;
    ctx.font = "500 24px " + sans;
    drawWrappedText(
      ctx,
      myArchetype
        ? myArchetype.roast
        : "Swiped " + solo.count + " blind Margheritas with a " + (solo.yesRate ?? 0) + "% yes rate.",
      114,
      1698,
      W - 228,
      34,
      2,
    );
  } else {
    const roasts = profileRoasts(swipes, me, partner);
    ctx.fillStyle = pal.ink;
    ctx.font = "600 36px " + serif;
    ctx.fillText(roasts[0].title + ": " + roasts[0].headline, 114, 1652);
    ctx.fillStyle = pal.ink2;
    ctx.font = "500 23px " + sans;
    drawWrappedText(ctx, roasts[0].detail + " " + roasts[1].headline + ".", 114, 1696, W - 228, 32, 2);
  }

  ctx.fillStyle = pal.ink2;
  ctx.font = "600 22px " + sans;
  ctx.textAlign = "center";
  ctx.fillText("Certified Neapolitan Forno Porno · davej91.github.io/cotta-napoli", W / 2, 1852);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode PNG"))), "image/png");
  });

  const filename = "cotta-taste-dna-" + new Date().toISOString().slice(0, 10) + ".png";
  const file = new File([blob], filename, { type: "image/png" });

  try {
    if (navigator.canShare?.({ files: [file] }) && navigator.share) {
      await navigator.share({
        title: "Cotta · Napoli Taste DNA",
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
