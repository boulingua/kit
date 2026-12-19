/* A transition in a collapsed disclosure may never finish. Bound this from
   Node so a paused browser frame cannot block the whole accessibility run. */
async function settleTransitions(page, timeoutMs = 10000) {
  let timer;
  try {
    await Promise.race([
      page.evaluate(async () => {
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        const animations = document.getAnimations().filter(
          animation => animation.effect?.getTiming().iterations !== Infinity
        );
        await Promise.all(animations.map(animation => animation.finished.catch(() => {})));
      }),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(
          'Theme transitions did not settle within ' + timeoutMs + ' ms on ' + page.url()
        )), timeoutMs);
      })
    ]);
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { settleTransitions };
