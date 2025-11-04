<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Medidor de Açúcar de Bebidas</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { font-family: system-ui, sans-serif; }
  </style>
</head>
<body class="bg-gray-100 min-h-screen flex items-center justify-center p-4">
  <div class="max-w-4xl w-full bg-white rounded-2xl shadow-lg p-6">
    <header class="mb-6">
      <h1 class="text-2xl font-semibold">Medidor de Açúcar de Bebidas</h1>
      <p class="text-sm text-gray-600 mt-1">Selecione uma bebida, ajuste o volume e veja quanto de açúcar há nela.</p>
    </header>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="col-span-2">
        <label class="block text-sm font-medium text-gray-700">Bebida</label>
        <select id="drinkSelect" class="mt-1 block w-full rounded-md border px-3 py-2"></select>

        <div class="mt-4">
          <label class="flex items-center gap-2 text-sm">
            <input type="checkbox" id="manualCheck" class="form-checkbox" /> Inserir gramas de açúcar manualmente
          </label>
        </div>

        <div id="volumeInputBox" class="mt-4">
          <label class="block text-sm font-medium text-gray-700">Volume (ml)</label>
          <input type="number" id="volumeInput" min="0" class="mt-1 block w-full rounded-md border px-3 py-2" value="350" />
        </div>

        <div id="manualInputBox" class="mt-4 hidden">
          <label class="block text-sm font-medium text-gray-700">Gramas de açúcar (manual)</label>
          <input type="number" id="manualGrams" min="0" class="mt-1 block w-full rounded-md border px-3 py-2" />
        </div>

        <div class="mt-6 flex gap-3">
          <button id="exportBtn" class="px-4 py-2 rounded-lg border hover:bg-gray-50">Exportar CSV</button>
          <button id="resetBtn" class="px-4 py-2 rounded-lg bg-gray-100 border">Resetar</button>
        </div>
      </div>

      <aside class="p-4 bg-gray-50 rounded-lg">
        <h2 class="text-lg font-medium">Resultados</h2>
        <div id="results" class="mt-3 text-sm">
          <p><strong>Bebida:</strong> —</p>
          <p><strong>Açúcar:</strong> 0 g</p>
          <p><strong>Colheres de chá:</strong> 0 tsp</p>
          <p class="text-gray-600 mt-2">Referência diária (OMS): 25 g</p>
        </div>

        <div class="mt-4">
          <label class="block text-sm font-medium text-gray-700">Medidor</label>
          <div class="w-full h-4 bg-gray-200 rounded-full overflow-hidden mt-2">
            <div id="meterBar" class="h-full rounded-full bg-blue-400" style="width: 0%"></div>
          </div>
          <div id="meterText" class="mt-2 text-sm text-gray-600">0 g de 60 g</div>
          <div id="alertBox" class="hidden mt-3 p-3 bg-red-50 border border-red-100 rounded text-sm text-red-600"></div>
        </div>

        <div class="mt-4 text-xs text-gray-500">Observação: valores são aproximados. Verifique o rótulo do produto.</div>
      </aside>
    </div>
  </div>

  <script>
    const DRINKS = [
      { id: 'cola', name: 'Refrigerante cola (ex.: Coca)', sugarPer100ml: 10.6 },
      { id: 'suco_laranja', name: 'Suco de laranja industrial', sugarPer100ml: 9.0 },
      { id: 'energetico', name: 'Bebida energética', sugarPer100ml: 11.0 },
      { id: 'iced_tea', name: 'Chá gelado adoçado', sugarPer100ml: 7.5 },
      { id: 'leite_chocolate', name: 'Achocolatado', sugarPer100ml: 12.0 },
      { id: 'agua', name: 'Água (0g)', sugarPer100ml: 0 },
      { id: 'suco_natural', name: 'Suco natural sem adição', sugarPer100ml: 6.5 },
      { id: 'cafe_com_acucar', name: 'Café adoçado (médio)', sugarPer100ml: 2.0 }
    ];

    const GRAMS_PER_TSP = 4.0;
    const REFERENCE_DAILY_LIMIT = 25;

    const drinkSelect = document.getElementById('drinkSelect');
    const volumeInput = document.getElementById('volumeInput');
    const manualCheck = document.getElementById('manualCheck');
    const manualInputBox = document.getElementById('manualInputBox');
    const volumeInputBox = document.getElementById('volumeInputBox');
    const manualGrams = document.getElementById('manualGrams');
    const results = document.getElementById('results');
    const meterBar = document.getElementById('meterBar');
    const meterText = document.getElementById('meterText');
    const alertBox = document.getElementById('alertBox');
    const exportBtn = document.getElementById('exportBtn');
    const resetBtn = document.getElementById('resetBtn');

    // Preencher select
    DRINKS.forEach(d => {
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = `${d.name} — ${d.sugarPer100ml} g/100ml`;
      drinkSelect.appendChild(opt);
    });

    function updateResults() {
      const selected = DRINKS.find(d => d.id === drinkSelect.value) || DRINKS[0];
      const useManual = manualCheck.checked;
      const sugarGrams = useManual ? Number(manualGrams.value) || 0 : (selected.sugarPer100ml * (Number(volumeInput.value) || 0)) / 100;
      const sugarTsp = sugarGrams / GRAMS_PER_TSP;

      results.innerHTML = `
        <p><strong>Bebida:</strong> ${selected.name}</p>
        <p><strong>Açúcar:</strong> ${sugarGrams.toFixed(2)} g</p>
        <p><strong>Colheres de chá:</strong> ${sugarTsp.toFixed(2)} tsp</p>
        <p class='text-gray-600 mt-2'>Referência diária (OMS): ${REFERENCE_DAILY_LIMIT} g</p>
      `;

      const percent = Math.min(100, (sugarGrams / 60) * 100);
      meterBar.style.width = percent + '%';
      meterBar.style.background = sugarGrams <= REFERENCE_DAILY_LIMIT ? 'linear-gradient(90deg,#60a5fa,#06b6d4)' : 'linear-gradient(90deg,#f97316,#ef4444)';
      meterText.textContent = `${sugarGrams.toFixed(1)} g de 60 g`;

      if (sugarGrams > REFERENCE_DAILY_LIMIT) {
        alertBox.textContent = `⚠️ Essa porção ultrapassa a referência diária de ${REFERENCE_DAILY_LIMIT} g!`;
        alertBox.classList.remove('hidden');
      } else {
        alertBox.classList.add('hidden');
      }
    }

    drinkSelect.addEventListener('change', updateResults);
    volumeInput.addEventListener('input', updateResults);
    manualGrams.addEventListener('input', updateResults);

    manualCheck.addEventListener('change', () => {
      manualInputBox.classList.toggle('hidden', !manualCheck.checked);
      volumeInputBox.classList.toggle('hidden', manualCheck.checked);
      updateResults();
    });

    exportBtn.addEventListener('click', () => {
      const selected = DRINKS.find(d => d.id === drinkSelect.value);
      const useManual = manualCheck.checked;
      const sugarGrams = useManual ? Number(manualGrams.value) || 0 : (selected.sugarPer100ml * (Number(volumeInput.value) || 0)) / 100;
      const sugarTsp = sugarGrams / GRAMS_PER_TSP;

      const csv = `Bebida;Volume (ml);Açúcar (g);Colheres de chá (tsp);Açúcar/100ml (g)\n${selected.name};${useManual ? '— (manual)' : volumeInput.value};${sugarGrams.toFixed(2)};${sugarTsp.toFixed(2)};${selected.sugarPer100ml}`;
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'medidor_acucar.csv';
      a.click();
      URL.revokeObjectURL(url);
    });

    resetBtn.addEventListener('click', () => {
      drinkSelect.value = 'cola';
      volumeInput.value = 350;
      manualCheck.checked = false;
      manualGrams.value = '';
      manualInputBox.classList.add('hidden');
      volumeInputBox.classList.remove('hidden');
      updateResults();
    });

    updateResults();
  </script>
</body>
</html>