// Questions have a fixed target independent of the current slider value.
// Keep responses in memory so changing language preserves the selected answer.
(() => {
  const A = Atlas,
    { t, icon, esc } = A;
  const answers = {
    enhance: [1, '0', '1', '1.804'],
    atom: [0, '0.5 a₀', '1 a₀', '2 a₀'],
    spin: [2, '1', '2', '∛2'],
    mixing: [1, '25%', '20%', '50%'],
    range: [2, 'PBE', 'B3LYP', 'PBE0'],
    charge: [2, '−0.2', '0', '+0.2'],
    vqe: [0, '39°', '−39°', '90°'],
    krr: [1, '0', 'I', '2I'],
  };
  const selected = new Map();
  A.practice = (key) => {
    const [correct, ...options] = answers[key];
    const selectedIndex = selected.get(key);
    const hit = correct === selectedIndex;
    const msg = selectedIndex == null ? '' : hit ? t('correct') + ' ' + t(key + 'Why') : t('retry');
    return (
      '<section class="practice"><h3>' +
      t('quiz') +
      '</h3><div id="question">' +
      t(key + 'Quiz') +
      '</div>' +
      '<div class="choices" role="group" aria-labelledby="question">' +
      options
        .map((option, i) => {
          const pressed = selectedIndex === i;
          return (
            '<button aria-pressed="' +
            pressed +
            '" data-choice="' +
            i +
            '" class="' +
            (pressed ? (hit ? 'right' : 'wrong') : '') +
            '">' +
            (pressed ? icon(hit ? 'check' : 'close', 15) : '') +
            esc(option) +
            '</button>'
          );
        })
        .join('') +
      '</div><p role="status">' +
      msg +
      '</p></section>'
    );
  };
  A.$('workspace').addEventListener('click', (e) => {
    const button = e.target.closest('[data-choice]');
    if (!button) return;
    const i = Number(button.dataset.choice);
    const key = A.state.lab;
    selected.set(key, i);
    const el = button.closest('.practice');
    const result = el.querySelector('p');
    const holder = document.createElement('div');
    holder.innerHTML = A.practice(key);
    el.querySelector('.choices').replaceWith(holder.querySelector('.choices'));
    result.textContent = holder.querySelector('p').textContent;
    el.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
  });
})();
