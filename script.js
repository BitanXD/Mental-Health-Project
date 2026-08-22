const form = document.querySelector('#assessment-form');
const usageRange = document.querySelector('#usage-range');
const usageOutput = document.querySelector('#usage-output');
const errorMessage = document.querySelector('#form-error');
const resultEmpty = document.querySelector('#result-empty');
const resultContent = document.querySelector('#result-content');
const scoreValue = document.querySelector('#score-value');
const scoreMeter = document.querySelector('#score-meter-fill');
const scoreMessage = document.querySelector('#score-message');
const resetButton = document.querySelector('#reset-button');

const API_URL = 'https://mental-health-project-2r6c.onrender.com/predict';

usageRange.addEventListener('input', () => {
  usageOutput.textContent = `${Number(usageRange.value).toFixed(1)} hrs`;
});

function getPayload() {
  const formData = new FormData(form);
  return {
    Age: Number(formData.get('Age')),
    Gender: formData.get('Gender'),
    Country: formData.get('Country').trim(),
    Academic_Level: formData.get('Academic_Level'),
    Most_Used_Platform: formData.get('Most_Used_Platform'),
    Purpose_Of_Use: formData.get('Purpose_Of_Use'),
    Avg_Daily_Usage_Hours: Number(formData.get('Avg_Daily_Usage_Hours')),
    Daily_Unlocks: Number(formData.get('Daily_Unlocks')),
    Study_Hours: Number(formData.get('Study_Hours')),
    Physical_Activity_Hours: Number(formData.get('Physical_Activity_Hours')),
    Sleep_Hours_Per_Night: Number(formData.get('Sleep_Hours_Per_Night')),
    Stress_Level: formData.get('Stress_Level')
  };
}

function getScoreMessage(score) {
  if (score >= 7.5) return 'Your current rhythm looks fairly well supported.';
  if (score >= 5.5) return 'There is a steady base here, with room for gentler balance.';
  return 'This may be a useful moment to pause, reconnect, and seek support.';
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorMessage.hidden = true;

  if (!form.reportValidity()) return;

  const button = form.querySelector('.primary-button');
  const buttonLabel = button.querySelector('span');
  button.disabled = true;
  buttonLabel.textContent = 'Reading your rhythm...';

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(getPayload())
    });

    if (!response.ok) {
      const detail = await response.json().catch(() => null);
      throw new Error(detail?.detail?.[0]?.msg || 'The assessment could not be completed.');
    }

    const data = await response.json();
    const score = Number(data.predictedMentalHealthScore);
    scoreValue.textContent = score.toFixed(2);
    scoreMeter.style.width = `${Math.min(Math.max(score * 10, 0), 100)}%`;
    scoreMessage.textContent = getScoreMessage(score);
    resultEmpty.hidden = true;
    resultContent.hidden = false;
  } catch (error) {
    showError(error.message.includes('fetch') ? 'The API is unavailable. Start FastAPI on port 8000 and try again.' : error.message);
  } finally {
    button.disabled = false;
    buttonLabel.textContent = 'Calculate my snapshot';
  }
});

resetButton.addEventListener('click', () => {
  form.reset();
  usageRange.value = '4';
  usageOutput.textContent = '4.0 hrs';
  resultContent.hidden = true;
  resultEmpty.hidden = false;
  errorMessage.hidden = true;
  window.scrollTo({ top: document.querySelector('#assessment-form').offsetTop - 30, behavior: 'smooth' });
});
