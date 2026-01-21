// Division Quiz for kids — divisors 1..9, 5 seconds per question
(function(){
  const TIME_LIMIT = 5; // seconds per question

  // --- Audio (synthesized) ---
  // Simple Web Audio API tones for correct / wrong / timeout.
  let audioCtx = null;
  function ensureAudio(){ if(!audioCtx){ audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } }
  function playTone(freq, type = 'sine', duration = 0.12, gain = 0.12){
    try{
      ensureAudio();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.value = gain;
      o.connect(g); g.connect(audioCtx.destination);
      const now = audioCtx.currentTime;
      o.start(now);
      g.gain.setValueAtTime(gain, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      setTimeout(()=>{ try{ o.stop(); }catch(e){} }, duration*1000 + 30);
    }catch(e){ /* audio may be blocked in some environments */ }
  }
  function playCorrectSound(){
    // bright short chord
    playTone(880, 'sine', 0.12, 0.12);
    setTimeout(()=> playTone(1320, 'sine', 0.12, 0.06), 40);
  }
  function playWrongSound(){
    // low buzzer
    playTone(220, 'sawtooth', 0.25, 0.14);
  }
  function playTimeoutSound(){ playWrongSound(); }

  // UI elements
  const startScreen = document.getElementById('start-screen');
  const quizScreen = document.getElementById('quiz-screen');
  const endScreen = document.getElementById('end-screen');
  const startBtn = document.getElementById('startBtn');
  const retryBtn = document.getElementById('retryBtn');
  const endBtn = document.getElementById('endBtn');
  const submitBtn = document.getElementById('submitBtn');
  const questionEl = document.getElementById('question');
  const answerInput = document.getElementById('answer');
  const feedbackEl = document.getElementById('feedback');
  const scoreEl = document.getElementById('score');
  const finalScoreEl = document.getElementById('finalScore');
  const finalMessageEl = document.getElementById('finalMessage');
  const timerBar = document.getElementById('timer-bar');
  const timerText = document.getElementById('timer-text');
  const numQuestionsSel = document.getElementById('numQuestions');
  const highScoreEl = document.getElementById('highScore');

  let current = null; // {dividend, divisor, answer}
  let timer = null; // interval id
  let timeLeft = TIME_LIMIT;
  let score = 0;
  let qIndex = 0;
  let totalQuestions = 10;

  function readHighScore(){
    return parseInt(localStorage.getItem('divQuizHighScore')||'0',10);
  }

  function writeHighScore(v){
    localStorage.setItem('divQuizHighScore', String(v));
  }

  function show(el){ el.classList.remove('hidden'); }
  function hide(el){ el.classList.add('hidden'); }

  function generateQuestion(){
    // divisor between 1 and 9, quotient between 1 and 9 -> dividend = divisor*quotient
    const divisor = Math.floor(Math.random()*9)+1;
    const quotient = Math.floor(Math.random()*9)+1;
    const dividend = divisor * quotient;
    return { dividend, divisor, answer: quotient };
  }

  function renderQuestion(){
    if(!current) return;
    questionEl.textContent = `${current.dividend} ÷ ${current.divisor} = ?`;
    answerInput.value = '';
    answerInput.focus();
    feedbackEl.textContent = '';
  }

  function updateScore(){ scoreEl.textContent = `Score: ${score}`; }

  function updateHighScoreUI(){ highScoreEl.textContent = `High score: ${readHighScore()}`; }

  function startTimer(){
    stopTimer();
    timeLeft = TIME_LIMIT;
    timerText.textContent = String(timeLeft);
    timerBar.style.transform = 'scaleX(1)';
    const start = Date.now();
    timer = setInterval(()=>{
      const elapsed = (Date.now()-start)/1000;
      const rem = Math.max(0, TIME_LIMIT - elapsed);
      timeLeft = rem;
      timerText.textContent = String(Math.ceil(rem));
      timerBar.style.transform = `scaleX(${rem / TIME_LIMIT})`;
      if(rem <= 0.001){
        // timeout
        stopTimer();
        handleTimeout();
      }
    }, 100);
  }

  function stopTimer(){ if(timer) { clearInterval(timer); timer = null; } }

  function handleTimeout(){
    feedbackEl.textContent = `Time's up — answer: ${current.answer}`;
    feedbackEl.style.color = 'var(--danger)';
    playTimeoutSound();
    nextAfterDelay(1400);
  }

  // Accept either a selected number (from buttons) or read the input value
  function submitAnswer(selected){
    if(!current) return;
    stopTimer();
    let num = null;
    if(typeof selected === 'number'){
      num = selected;
    } else {
      const val = answerInput.value.trim();
      num = parseInt(val,10);
      if(val === '' || isNaN(num)){
        feedbackEl.textContent = 'Please enter a number';
        feedbackEl.style.color = 'var(--muted)';
        // restart timer a bit to let them try quickly
        startTimer();
        return;
      }
    }

    // disable choices briefly to prevent double taps
    setChoicesDisabled(true);

    if(num === current.answer){
      score += 1;
      feedbackEl.textContent = 'Nice! ✅';
      feedbackEl.style.color = 'var(--accent)';
      playCorrectSound();
      updateScore();
      nextAfterDelay(700);
    } else {
      feedbackEl.textContent = `Oops — correct: ${current.answer}`;
      feedbackEl.style.color = 'var(--danger)';
      playWrongSound();
      nextAfterDelay(1200);
    }
  }

  function nextAfterDelay(ms){
    setTimeout(()=>{
      nextQuestion();
    }, ms);
  }

  function nextQuestion(){
    qIndex += 1;
    if(qIndex > totalQuestions){
      endQuiz();
      return;
    }
    current = generateQuestion();
    renderQuestion();
    setChoicesDisabled(false);
    startTimer();
  }

  function startQuiz(){
    totalQuestions = parseInt(numQuestionsSel.value,10) || 10;
    score = 0; qIndex = 0;
    updateScore();
    updateHighScoreUI();
    // create audio context on user gesture so browsers allow sound
    try{ ensureAudio(); }catch(e){}
    hide(startScreen); show(quizScreen); hide(endScreen);
    current = generateQuestion();
    nextQuestion();
  }

  function endQuiz(){
    stopTimer();
    hide(quizScreen); show(endScreen);
    finalScoreEl.textContent = `Your score: ${score} / ${totalQuestions}`;
    const pct = Math.round((score/totalQuestions)*100);
    finalMessageEl.textContent = `You got ${pct}% right.`;
    const high = readHighScore();
    if(score > high){ writeHighScore(score); finalMessageEl.textContent += ' New high score — well done! 🎉'; }
    updateHighScoreUI();
  }

  // Event listeners
  startBtn.addEventListener('click', startQuiz);
  submitBtn.addEventListener('click', submitAnswer);
  endBtn.addEventListener('click', ()=>{ endQuiz(); });
  retryBtn.addEventListener('click', ()=>{ hide(endScreen); show(startScreen); });

  // choice buttons (1..9) for touch screens
  const choiceButtons = Array.from(document.querySelectorAll('.choice-btn'));
  function setChoicesDisabled(dis){
    choiceButtons.forEach(b=>{ b.disabled = !!dis; if(dis) b.classList.add('disabled'); else b.classList.remove('disabled'); });
  }
  choiceButtons.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const val = parseInt(btn.dataset.val,10);
      submitAnswer(val);
    });
  });

  // Allow Enter to submit
  answerInput.addEventListener('keydown', (e)=>{
    if(e.key === 'Enter'){
      submitAnswer();
      e.preventDefault();
    }
  });

  // Initialize UI
  updateHighScoreUI();
  updateScore();
  // Focus start
  startBtn.focus();

})();
