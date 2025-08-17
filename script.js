(function(){
  const display = document.getElementById('display');
  const grid = document.querySelector('.grid');
  const themeToggle = document.getElementById('themeToggle');

  // Load theme preference
  const applyTheme = (mode) => {
    if(mode === 'dark'){
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme','dark');
      themeToggle.textContent = '🌞';
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme','light');
      themeToggle.textContent = '🌓';
    }
  };
  applyTheme(localStorage.getItem('theme') || 'light');

  themeToggle.addEventListener('click', ()=>{
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    applyTheme(next);
  });

  // Helpers
  const append = (val) => {
    // Prevent multiple decimals in a number segment
    if(val === '.'){
      const parts = display.value.split(/[\+\-\*\/%]/);
      const last = parts[parts.length-1];
      if(last.includes('.')) return;
    }
    display.value += val;
  };

  const clearAll = () => display.value = '';
  const delOne = () => display.value = display.value.slice(0, -1);

  // Evaluation with sanitization (digits, operators, parentheses, decimal)
  const safeEval = (expr) => {
    if(!expr) return '';
    // Replace fancy symbols
    expr = expr.replace(/÷/g,'/').replace(/×/g,'*');
    // Only allow safe chars
    if(!/^[0-9\.\+\-\*\/%\s\(\)]+$/.test(expr)){
      throw new Error('Invalid characters');
    }
    // Avoid leading operators (except minus) and consecutive operators
    if(/[\+\*\/%]\s*[\+\*\/%]/.test(expr)){
      throw new Error('Consecutive operators');
    }
    // Evaluate
    // eslint-disable-next-line no-new-func
    const result = Function(`'use strict'; return (${expr});`)();
    if(!isFinite(result)) throw new Error('Math error');
    return result;
  };

  const compute = () => {
    try{
      const result = safeEval(display.value);
      if(result === '') return;
      display.value = String(result);
    }catch(e){
      display.value = 'Error';
      setTimeout(()=>{ display.value = ''; }, 900);
    }
  };

  // Click handling
  grid.addEventListener('click', (e)=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    const n = btn.dataset.num;
    const op = btn.dataset.op;
    const k = btn.dataset.key;

    if(n) append(n);
    else if(op) append(op);
    else if(k === 'Clear') clearAll();
    else if(k === 'Backspace') delOne();
    else if(k === 'Enter') compute();
  });

  // Keyboard support
  window.addEventListener('keydown', (e)=>{
    const { key } = e;
    if(/[0-9]/.test(key)) append(key);
    else if(['+','-','*','/','%','.','(',')'].includes(key)) append(key);
    else if(key === 'Enter' || key === '='){ e.preventDefault(); compute(); }
    else if(key === 'Backspace'){ delOne(); }
    else if(key.toLowerCase() === 'c' || key === 'Escape'){ clearAll(); }
  });
})();