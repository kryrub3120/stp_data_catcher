/**
 * STP Data Collector - Main Application Logic
 * Prototyp v1.0 - 28.12.2022
 * © Sportpredictor Sp. z o.o.
 */

// Current player being edited (null for new player)
let currentPlayerId = null;

/**
 * Initialize application on page load
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('STP Data Collector v1.0 - 28.12.2022');
    console.log('© Sportpredictor Sp. z o.o.');
    
    // Setup all auto-calculation listeners
    setupAutoCalculations();
    
    // Setup PDF upload listener
    setupPdfUpload();
    
    // Load players list
    loadPlayersList();
    
    // Set default test date/time to now
    const now = new Date();
    const localDateTime = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
    document.getElementById('testDateTime').value = localDateTime;
});

/**
 * Toggle accordion sections
 */
function toggleAccordion(header) {
    const content = header.nextElementSibling;
    const icon = header.querySelector('.accordion-icon');
    
    // Toggle active class
    header.classList.toggle('active');
    
    // Toggle content visibility
    if (content.style.display === 'block') {
        content.style.display = 'none';
        icon.textContent = '▶';
    } else {
        content.style.display = 'block';
        icon.textContent = '▼';
    }
}

/**
 * Setup all auto-calculation listeners
 */
function setupAutoCalculations() {
    // Birth date -> month, quarter, half calculations
    document.getElementById('birthDate').addEventListener('change', function() {
        const date = new Date(this.value);
        if (!isNaN(date.getTime())) {
            const month = date.getMonth() + 1; // 0-indexed
            document.getElementById('birthMonth').value = month;
            document.getElementById('birthQuarter').value = Math.ceil(month / 3);
            document.getElementById('birthHalf').value = month <= 6 ? 1 : 2;
        }
    });
    
    // Body height average
    ['bodyHeight1', 'bodyHeight2'].forEach(id => {
        document.getElementById(id).addEventListener('input', calculateBodyHeightAvg);
    });
    
    // Sitting height average
    ['sittingHeight1', 'sittingHeight2'].forEach(id => {
        document.getElementById(id).addEventListener('input', calculateSittingHeightAvg);
    });
    
    // SJ calculations
    ['sj1', 'sj2', 'sj3', 'sj4'].forEach(id => {
        document.getElementById(id).addEventListener('input', calculateSJStats);
    });
    
    // CMJ calculations
    ['cmj1', 'cmj2', 'cmj3', 'cmj4'].forEach(id => {
        document.getElementById(id).addEventListener('input', calculateCMJStats);
    });
    
    // CODAT best
    ['codat1', 'codat2'].forEach(id => {
        document.getElementById(id).addEventListener('input', calculateBestCodat);
    });
}

/**
 * Calculate body height average
 */
function calculateBodyHeightAvg() {
    const h1 = parseFloat(document.getElementById('bodyHeight1').value);
    const h2 = parseFloat(document.getElementById('bodyHeight2').value);
    
    if (!isNaN(h1) && !isNaN(h2)) {
        const avg = (h1 + h2) / 2;
        document.getElementById('bodyHeightAvg').value = avg.toFixed(1);
    }
}

/**
 * Calculate sitting height average
 */
function calculateSittingHeightAvg() {
    const h1 = parseFloat(document.getElementById('sittingHeight1').value);
    const h2 = parseFloat(document.getElementById('sittingHeight2').value);
    
    if (!isNaN(h1) && !isNaN(h2)) {
        const avg = (h1 + h2) / 2;
        document.getElementById('sittingHeightAvg').value = avg.toFixed(1);
    }
}

/**
 * Calculate SJ statistics
 */
function calculateSJStats() {
    const values = [
        parseFloat(document.getElementById('sj1').value) || 0,
        parseFloat(document.getElementById('sj2').value) || 0,
        parseFloat(document.getElementById('sj3').value) || 0,
        parseFloat(document.getElementById('sj4').value) || 0
    ].filter(v => v > 0);
    
    if (values.length > 0) {
        const best = Math.max(...values);
        const avg = values.reduce((a, b) => a + b, 0) / values.length;
        
        document.getElementById('bestSJ').value = best.toFixed(1);
        document.getElementById('sjAvg').value = avg.toFixed(1);
        
        // Calculate CMJ/SJ ratio if CMJ is available
        calculateCMJSJRatio();
    }
}

/**
 * Calculate CMJ statistics
 */
function calculateCMJStats() {
    const values = [
        parseFloat(document.getElementById('cmj1').value) || 0,
        parseFloat(document.getElementById('cmj2').value) || 0,
        parseFloat(document.getElementById('cmj3').value) || 0,
        parseFloat(document.getElementById('cmj4').value) || 0
    ].filter(v => v > 0);
    
    if (values.length > 0) {
        const best = Math.max(...values);
        const avg = values.reduce((a, b) => a + b, 0) / values.length;
        
        document.getElementById('bestCMJ').value = best.toFixed(1);
        document.getElementById('cmjAvg').value = avg.toFixed(1);
        
        // Calculate CMJ/SJ ratio
        calculateCMJSJRatio();
    }
}

/**
 * Calculate CMJ/SJ ratio
 */
function calculateCMJSJRatio() {
    const bestCMJ = parseFloat(document.getElementById('bestCMJ').value);
    const bestSJ = parseFloat(document.getElementById('bestSJ').value);
    
    if (!isNaN(bestCMJ) && !isNaN(bestSJ) && bestSJ > 0) {
        const ratio = bestCMJ / bestSJ;
        document.getElementById('cmjSjRatio').value = ratio.toFixed(2);
    }
}

/**
 * Calculate best CODAT
 */
function calculateBestCodat() {
    const c1 = parseFloat(document.getElementById('codat1').value);
    const c2 = parseFloat(document.getElementById('codat2').value);
    
    const values = [c1, c2].filter(v => !isNaN(v) && v > 0);
    
    if (values.length > 0) {
        const best = Math.min(...values);
        document.getElementById('bestCodat').value = best.toFixed(2);
    }
}

/**
 * Setup PDF upload functionality
 */
function setupPdfUpload() {
    document.getElementById('inbodyPdfInput').addEventListener('change', async function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const statusDiv = document.getElementById('uploadStatus');
        statusDiv.innerHTML = '<div class="loading"></div> Parsowanie PDF...';
        
        try {
            const data = await parseInBodyPDF(file);
            populateInBodyData(data);
            statusDiv.innerHTML = '<div class="message message-success">✅ PDF wczytany pomyślnie!</div>';
            
            setTimeout(() => {
                statusDiv.innerHTML = '';
            }, 3000);
        } catch (error) {
            console.error('Error parsing PDF:', error);
            statusDiv.innerHTML = '<div class="message message-error">❌ Błąd parsowania PDF: ' + error.message + '</div>';
        }
    });
}

/**
 * Populate form with InBody data
 */
function populateInBodyData(data) {
    const fieldMapping = {
        bodyMass: 'inbodyMass',
        totalBodyWater: 'totalBodyWater',
        protein: 'protein',
        minerals: 'minerals',
        bodyFatMass: 'bodyFatMass',
        leanBodyMass: 'leanBodyMass',
        skeletalMuscleMass: 'skeletalMuscleMass',
        bmi: 'bmi',
        percentBodyFat: 'percentBodyFat',
        waistHipRatio: 'waistHipRatio',
        basalMetabolicRate: 'basalMetabolicRate',
        inbodyScore: 'inbodyScore',
        segmentalLean: {
            ra: 'segLeanRA',
            la: 'segLeanLA',
            tr: 'segLeanTR',
            rl: 'segLeanRL',
            ll: 'segLeanLL'
        },
        segmentalFat: {
            ra: 'segFatRA',
            la: 'segFatLA',
            tr: 'segFatTR',
            rl: 'segFatRL',
            ll: 'segFatLL'
        }
    };
    
    // Fill basic fields
    for (const [dataKey, fieldId] of Object.entries(fieldMapping)) {
        if (typeof fieldId === 'string' && data[dataKey] !== undefined) {
            document.getElementById(fieldId).value = data[dataKey];
        }
    }
    
    // Fill segmental lean
    if (data.segmentalLean) {
        for (const [key, fieldId] of Object.entries(fieldMapping.segmentalLean)) {
            if (data.segmentalLean[key] !== undefined) {
                document.getElementById(fieldId).value = data.segmentalLean[key];
            }
        }
    }
    
    // Fill segmental fat
    if (data.segmentalFat) {
        for (const [key, fieldId] of Object.entries(fieldMapping.segmentalFat)) {
            if (data.segmentalFat[key] !== undefined) {
                document.getElementById(fieldId).value = data.segmentalFat[key];
            }
        }
    }
    
    // Highlight InBody section
    const inbodySection = document.querySelector('.form-accordion:last-of-type .accordion-header');
    if (!inbodySection.classList.contains('active')) {
        toggleAccordion(inbodySection);
    }
}

/**
 * Collect all form data
 */
function collectFormData() {
    return {
        // Identification
        playerId: document.getElementById('playerId').value,
        birthYear: document.getElementById('birthYear').value,
        group: document.getElementById('group').value,
        sex: document.getElementById('sex').value,
        testDateTime: document.getElementById('testDateTime').value,
        birthDate: document.getElementById('birthDate').value,
        birthMonth: document.getElementById('birthMonth').value,
        birthQuarter: document.getElementById('birthQuarter').value,
        birthHalf: document.getElementById('birthHalf').value,
        
        // Anthropometric
        bodyMass: document.getElementById('bodyMass').value,
        bodyHeight1: document.getElementById('bodyHeight1').value,
        bodyHeight2: document.getElementById('bodyHeight2').value,
        bodyHeightAvg: document.getElementById('bodyHeightAvg').value,
        benchHeight: document.getElementById('benchHeight').value,
        sittingHeight1: document.getElementById('sittingHeight1').value,
        sittingHeight2: document.getElementById('sittingHeight2').value,
        sittingHeightAvg: document.getElementById('sittingHeightAvg').value,
        
        // SJ Tests
        sj1: document.getElementById('sj1').value,
        sj2: document.getElementById('sj2').value,
        sj3: document.getElementById('sj3').value,
        sj4: document.getElementById('sj4').value,
        bestSJ: document.getElementById('bestSJ').value,
        sjAvg: document.getElementById('sjAvg').value,
        sjPPO: document.getElementById('sjPPO').value,
        
        // CMJ Tests
        cmj1: document.getElementById('cmj1').value,
        cmj2: document.getElementById('cmj2').value,
        cmj3: document.getElementById('cmj3').value,
        cmj4: document.getElementById('cmj4').value,
        cmjAvg: document.getElementById('cmjAvg').value,
        bestCMJ: document.getElementById('bestCMJ').value,
        cmjPPO: document.getElementById('cmjPPO').value,
        cmjSjRatio: document.getElementById('cmjSjRatio').value,
        
        // Sprint Tests
        split0_5: document.getElementById('split0_5').value,
        split5_10: document.getElementById('split5_10').value,
        split10_15: document.getElementById('split10_15').value,
        split15_20: document.getElementById('split15_20').value,
        split20_25: document.getElementById('split20_25').value,
        split25_30: document.getElementById('split25_30').value,
        best30m: document.getElementById('best30m').value,
        best5mPPO: document.getElementById('best5mPPO').value,
        best30mPPO: document.getElementById('best30mPPO').value,
        
        // CODAT
        codat1: document.getElementById('codat1').value,
        codat2: document.getElementById('codat2').value,
        bestCodat: document.getElementById('bestCodat').value,
        
        // InBody 270
        inbodyMass: document.getElementById('inbodyMass').value,
        totalBodyWater: document.getElementById('totalBodyWater').value,
        protein: document.getElementById('protein').value,
        minerals: document.getElementById('minerals').value,
        bodyFatMass: document.getElementById('bodyFatMass').value,
        leanBodyMass: document.getElementById('leanBodyMass').value,
        skeletalMuscleMass: document.getElementById('skeletalMuscleMass').value,
        bmi: document.getElementById('bmi').value,
        percentBodyFat: document.getElementById('percentBodyFat').value,
        waistHipRatio: document.getElementById('waistHipRatio').value,
        basalMetabolicRate: document.getElementById('basalMetabolicRate').value,
        inbodyScore: document.getElementById('inbodyScore').value,
        
        // Segmental Lean
        segLeanRA: document.getElementById('segLeanRA').value,
        segLeanLA: document.getElementById('segLeanLA').value,
        segLeanTR: document.getElementById('segLeanTR').value,
        segLeanRL: document.getElementById('segLeanRL').value,
        segLeanLL: document.getElementById('segLeanLL').value,
        
        // Segmental Fat
        segFatRA: document.getElementById('segFatRA').value,
        segFatLA: document.getElementById('segFatLA').value,
        segFatTR: document.getElementById('segFatTR').value,
        segFatRL: document.getElementById('segFatRL').value,
        segFatLL: document.getElementById('segFatLL').value,
        
        // Metadata
        timestamp: new Date().toISOString(),
        _id: currentPlayerId || generateId()
    };
}

/**
 * Save player to database
 */
function savePlayer() {
    const data = collectFormData();
    
    // Validation
    if (!data.playerId) {
        alert('Proszę podać ID badanego!');
        return;
    }
    
    try {
        savePlayerData(data);
        alert('✅ Dane zawodnika zapisane pomyślnie!');
        resetForm();
        loadPlayersList();
    } catch (error) {
        console.error('Error saving player:', error);
        alert('❌ Błąd podczas zapisywania danych: ' + error.message);
    }
}

/**
 * Reset form
 */
function resetForm() {
    document.querySelectorAll('input').forEach(input => {
        if (input.type !== 'file') {
            input.value = '';
        }
    });
    document.querySelectorAll('select').forEach(select => {
        select.selectedIndex = 0;
    });
    
    currentPlayerId = null;
    
    // Set default test date/time to now
    const now = new Date();
    const localDateTime = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
    document.getElementById('testDateTime').value = localDateTime;
}

/**
 * Generate unique ID
 */
function generateId() {
    return 'player_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Load and display players list
 */
function loadPlayersList() {
    const players = getAllPlayers();
    const tableDiv = document.getElementById('playersTable');
    
    if (players.length === 0) {
        tableDiv.innerHTML = `
            <div class="empty-state">
                <p>📭 Brak zapisanych danych zawodników</p>
                <p style="font-size: 14px; margin-top: 10px;">Wypełnij formularz i kliknij "Zapisz zawodnika"</p>
            </div>
        `;
        return;
    }
    
    let html = '<table><thead><tr>';
    html += '<th>ID</th>';
    html += '<th>Data testu</th>';
    html += '<th>Rocznik</th>';
    html += '<th>Płeć</th>';
    html += '<th>Grupa</th>';
    html += '<th>Akcje</th>';
    html += '</tr></thead><tbody>';
    
    players.forEach(player => {
        html += '<tr>';
        html += `<td>${player.playerId || '-'}</td>`;
        html += `<td>${player.testDateTime ? new Date(player.testDateTime).toLocaleDateString('pl-PL') : '-'}</td>`;
        html += `<td>${player.birthYear || '-'}</td>`;
        html += `<td>${player.sex || '-'}</td>`;
        html += `<td>${player.group || '-'}</td>`;
        html += `<td>
            <button class="player-action-btn btn-edit" onclick="editPlayer('${player._id}')">✏️ Edytuj</button>
            <button class="player-action-btn btn-delete" onclick="deletePlayer('${player._id}')">🗑️ Usuń</button>
        </td>`;
        html += '</tr>';
    });
    
    html += '</tbody></table>';
    tableDiv.innerHTML = html;
}

/**
 * Edit player
 */
function editPlayer(id) {
    const player = getPlayerById(id);
    if (!player) {
        alert('Nie znaleziono zawodnika!');
        return;
    }
    
    currentPlayerId = id;
    
    // Populate form
    Object.keys(player).forEach(key => {
        const element = document.getElementById(key);
        if (element && player[key] !== undefined && player[key] !== null) {
            element.value = player[key];
        }
    });
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    alert('📝 Tryb edycji - dane zawodnika wczytane do formularza');
}

/**
 * Delete player
 */
function deletePlayer(id) {
    if (confirm('Czy na pewno chcesz usunąć tego zawodnika?')) {
        try {
            deletePlayerData(id);
            alert('✅ Zawodnik usunięty pomyślnie!');
            loadPlayersList();
        } catch (error) {
            console.error('Error deleting player:', error);
            alert('❌ Błąd podczas usuwania: ' + error.message);
        }
    }
}

/**
 * Clear all data
 */
function clearAllData() {
    if (confirm('UWAGA: To usunie WSZYSTKIE dane zawodników!\n\nCzy na pewno chcesz kontynuować?')) {
        if (confirm('To jest ostatnie ostrzeżenie. Czy jesteś absolutnie pewien?')) {
            try {
                clearDatabase();
                alert('✅ Baza danych wyczyszczona!');
                loadPlayersList();
            } catch (error) {
                console.error('Error clearing data:', error);
                alert('❌ Błąd podczas czyszczenia bazy: ' + error.message);
            }
        }
    }
}

/**
 * Export data
 */
function exportData() {
    const players = getAllPlayers();
    
    if (players.length === 0) {
        alert('Brak danych do eksportu!');
        return;
    }
    
    const format = confirm('Wybierz format eksportu:\n\nOK = JSON\nAnuluj = CSV');
    
    if (format) {
        exportToJSON(players);
    } else {
        exportToCSV(players);
    }
}
