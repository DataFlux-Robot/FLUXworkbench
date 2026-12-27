// FluxEasel web projection. Re-use the exact assembly buffers and shader used by Builds.
(() => {
  'use strict';
  function digest(data) {
    return crypto.subtle
      .digest('SHA-256', new TextEncoder().encode(JSON.stringify(data)))
      .then((x) => Array.from(new Uint8Array(x), (a) => a.toString(16).padStart(2, '0')).join(''));
  }
  window.FluxEasel = {
    digest,
    async render(M, report, alive) {
      if (M.revision !== report.revision || M.parts.length !== report.parts) throw Error('revision');
      const temp = document.createElement('canvas');
      temp.style.cssText =
        'position:fixed;pointer-events:none;top:0;left:0;width:640px;height:500px;visibility:hidden';
      document.body.append(temp);
      const media = {},
        keys = [
          ['assembly', '', 0, 0.56, 0.29],
          ['exploded', '', 1, 0.77, 0.42],
          ['drive', 'drive', 0, 0.69, 0.4],
          ['output', 'output', 0, 0.91, 0.4],
          ['board', 'pcb', 0, 0.45, 0.88],
          ['loom', 'energy', 0, 0.56, 0.33],
        ];
      const board = document.createElement('canvas');
      board.width = 640;
      board.height = 500;
      const ctx = board.getContext('2d', { alpha: false });
      let view;
      try {
        view = window.DFRenderer.attach(temp, M, () => {});
        for (const [key, group, split, az, el] of keys) {
          if (!alive()) throw Error('cancel');
          Object.assign(view.state, {
            group,
            split,
            solo: !!group,
            az,
            el: report.kind === 'table' ? Math.max(el, 0.42) : el,
          });
          view.draw();
          if (!Number(temp.dataset.loaded) || !temp.width) throw Error('render');
          ctx.fillStyle = '#F0F5F9';
          ctx.fillRect(0, 0, 640, 500);
          if (!split && !group) {
            ctx.drawImage(temp, 0, 0, 640, 500);
            const data = ctx.getImageData(0, 0, 640, 500).data;
            let bottom = 0;
            for (let j = data.length - 4; j >= 0; j -= 4)
              if (data[j] !== 240 || data[j + 1] !== 245 || data[j + 2] !== 249) {
                bottom = Math.floor(j / 2560);
                break;
              }
            ctx.fillRect(0, 0, 640, 500);
            ctx.save();
            ctx.translate(320, Math.min(469, bottom - 6));
            ctx.scale(report.kind === 'table' ? 1.24 : 1, 0.127);
            const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 192);
            shadow.addColorStop(0, '#10244933');
            shadow.addColorStop(1, '#10244900');
            ctx.fillStyle = shadow;
            ctx.fillRect(-200, -200, 400, 400);
            ctx.restore();
          }
          ctx.drawImage(temp, 0, 0, 640, 500);
          const pix = ctx.getImageData(0, 0, 640, 500).data;
          let area = 0;
          for (let j = 0; j < pix.length; j += 132)
            if (pix[j] < 221 || pix[j + 1] < 222 || pix[j + 2] < 225) area++;
          if (area < 8) throw Error('empty');
          media[key] = board.toDataURL('image/webp', 0.91);
          if (!media[key].startsWith('data:image/')) throw Error('render');
          await new Promise((ok) => requestAnimationFrame(ok));
        }
      } finally {
        view?.destroy();
        temp.remove();
      }
      report.shots = Object.fromEntries(
        await Promise.all(
          Object.entries(media).map(async ([k, v]) => [k, await digest([report.revision, k, v])]),
        ),
      );
      media.kit = media.assembly;
      return media;
    },
  };
})();
