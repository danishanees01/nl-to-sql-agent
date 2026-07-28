const form = document.getElementById('queryForm');
const btn = document.getElementById('queryBtn');
const resultBox = document.getElementById('result');
const errorBox = document.getElementById('errorBox');
const questionInput = document.getElementById('question');

document.querySelectorAll('.sample-btn').forEach(sampleBtn => {
  sampleBtn.addEventListener('click', () => {
    questionInput.value = sampleBtn.dataset.sample;
  });
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const question = questionInput.value.trim();

  resultBox.classList.add('hidden');
  errorBox.classList.add('hidden');
  btn.disabled = true;
  btn.textContent = 'Thinking...';

  try {
    const res = await fetch('/api/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Something went wrong.');
    }

    renderResult(data);
    resultBox.classList.remove('hidden');
  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Ask';
  }
});

function renderResult(data) {
  document.getElementById('sqlOutput').textContent = data.sql || '(no query generated)';
  document.getElementById('explanationOutput').textContent = data.explanation || '';

  const tableWrap = document.getElementById('tableWrap');
  tableWrap.innerHTML = '';

  if (!data.rows || data.rows.length === 0) {
    tableWrap.innerHTML = '<p class="no-results">No results.</p>';
    return;
  }

  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  data.columns.forEach(col => {
    const th = document.createElement('th');
    th.textContent = col;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  data.rows.forEach(row => {
    const tr = document.createElement('tr');
    data.columns.forEach(col => {
      const td = document.createElement('td');
      td.textContent = row[col];
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);

  tableWrap.appendChild(table);
}
