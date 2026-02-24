/**
 * STP Data Manager - LocalStorage Database Management
 * Prototyp v1.0 - 28.12.2022
 * © Sportpredictor Sp. z o.o.
 * 
 * Manages player data storage, retrieval, and export functionality.
 * Uses browser's localStorage API for offline data persistence.
 */

const STORAGE_KEY = 'stp_players_database';
const STORAGE_VERSION = '1.0';

/**
 * Initialize database (create if doesn't exist)
 */
function initDatabase() {
    if (!localStorage.getItem(STORAGE_KEY)) {
        const db = {
            version: STORAGE_VERSION,
            created: new Date().toISOString(),
            players: []
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    }
}

/**
 * Get database object
 * @returns {Object} Database object
 */
function getDatabase() {
    initDatabase();
    const dbString = localStorage.getItem(STORAGE_KEY);
    return JSON.parse(dbString);
}

/**
 * Save database object
 * @param {Object} db - Database object
 */
function saveDatabase(db) {
    db.lastModified = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

/**
 * Get all players
 * @returns {Array} Array of player objects
 */
function getAllPlayers() {
    const db = getDatabase();
    return db.players || [];
}

/**
 * Get player by ID
 * @param {string} id - Player ID
 * @returns {Object|null} Player object or null
 */
function getPlayerById(id) {
    const players = getAllPlayers();
    return players.find(p => p._id === id) || null;
}

/**
 * Save player data (create or update)
 * @param {Object} playerData - Player data object
 */
function savePlayerData(playerData) {
    const db = getDatabase();
    const existingIndex = db.players.findIndex(p => p._id === playerData._id);
    
    if (existingIndex >= 0) {
        // Update existing player
        db.players[existingIndex] = {
            ...playerData,
            updatedAt: new Date().toISOString()
        };
    } else {
        // Add new player
        db.players.push({
            ...playerData,
            createdAt: new Date().toISOString()
        });
    }
    
    saveDatabase(db);
}

/**
 * Delete player by ID
 * @param {string} id - Player ID
 */
function deletePlayerData(id) {
    const db = getDatabase();
    db.players = db.players.filter(p => p._id !== id);
    saveDatabase(db);
}

/**
 * Clear entire database
 */
function clearDatabase() {
    localStorage.removeItem(STORAGE_KEY);
    initDatabase();
}

/**
 * Export players data to JSON file
 * @param {Array} players - Players array
 */
function exportToJSON(players) {
    const exportData = {
        metadata: {
            project: 'SPORTPREDICTOR-STP',
            grant: 'POIR.01.03.01-00-0083/V.DV.001-02.00/22',
            version: STORAGE_VERSION,
            exportDate: new Date().toISOString(),
            recordCount: players.length,
            application: 'STP Data Collector v1.0'
        },
        players: players
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const fileName = `STP_Players_Export_${new Date().toISOString().split('T')[0]}_${players.length}records.json`;
    
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Export players data to CSV file
 * @param {Array} players - Players array
 */
function exportToCSV(players) {
    if (players.length === 0) {
        alert('Brak danych do eksportu!');
        return;
    }
    
    // Get all unique keys from all players
    const allKeys = new Set();
    players.forEach(player => {
        Object.keys(player).forEach(key => allKeys.add(key));
    });
    
    // Convert to sorted array for consistent column order
    const headers = Array.from(allKeys).sort();
    
    // Create CSV header row
    let csv = headers.map(h => `"${h}"`).join(',') + '\n';
    
    // Create CSV data rows
    players.forEach(player => {
        const row = headers.map(header => {
            let value = player[header];
            
            // Handle null/undefined
            if (value === null || value === undefined) {
                return '""';
            }
            
            // Handle objects (stringify them)
            if (typeof value === 'object') {
                value = JSON.stringify(value);
            }
            
            // Escape quotes and wrap in quotes
            value = String(value).replace(/"/g, '""');
            return `"${value}"`;
        });
        
        csv += row.join(',') + '\n';
    });
    
    // Create and download file
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const fileName = `STP_Players_Export_${new Date().toISOString().split('T')[0]}_${players.length}records.csv`;
    
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Import players from JSON file
 * @param {File} file - JSON file
 * @returns {Promise<number>} Number of imported players
 */
async function importFromJSON(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const content = e.target.result;
                const importData = JSON.parse(content);
                
                // Validate structure
                if (!importData.players || !Array.isArray(importData.players)) {
                    throw new Error('Nieprawidłowy format pliku JSON');
                }
                
                // Import players
                const db = getDatabase();
                let importedCount = 0;
                
                importData.players.forEach(player => {
                    // Check if player already exists
                    const existingIndex = db.players.findIndex(p => p._id === player._id);
                    
                    if (existingIndex < 0) {
                        db.players.push({
                            ...player,
                            importedAt: new Date().toISOString()
                        });
                        importedCount++;
                    }
                });
                
                saveDatabase(db);
                resolve(importedCount);
                
            } catch (error) {
                reject(error);
            }
        };
        
        reader.onerror = () => {
            reject(new Error('Błąd odczytu pliku'));
        };
        
        reader.readAsText(file);
    });
}

/**
 * Get database statistics
 * @returns {Object} Statistics object
 */
function getDatabaseStats() {
    const db = getDatabase();
    const players = db.players || [];
    
    return {
        totalPlayers: players.length,
        databaseVersion: db.version,
        createdDate: db.created,
        lastModified: db.lastModified,
        storageSize: new Blob([JSON.stringify(db)]).size,
        storageSizeKB: (new Blob([JSON.stringify(db)]).size / 1024).toFixed(2),
        avgRecordSize: players.length > 0 ? 
            (new Blob([JSON.stringify(db)]).size / players.length).toFixed(0) : 0
    };
}

/**
 * Search players by criteria
 * @param {Object} criteria - Search criteria
 * @returns {Array} Matching players
 */
function searchPlayers(criteria) {
    const players = getAllPlayers();
    
    return players.filter(player => {
        for (const [key, value] of Object.entries(criteria)) {
            if (value && player[key] !== value) {
                return false;
            }
        }
        return true;
    });
}

/**
 * Get players grouped by field
 * @param {string} field - Field to group by
 * @returns {Object} Grouped players
 */
function getPlayersGroupedBy(field) {
    const players = getAllPlayers();
    const grouped = {};
    
    players.forEach(player => {
        const key = player[field] || 'unknown';
        if (!grouped[key]) {
            grouped[key] = [];
        }
        grouped[key].push(player);
    });
    
    return grouped;
}

/**
 * Backup database to file
 */
function backupDatabase() {
    const db = getDatabase();
    const backupData = {
        ...db,
        backupDate: new Date().toISOString(),
        backupType: 'full'
    };
    
    const dataStr = JSON.stringify(backupData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const fileName = `STP_Database_Backup_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Restore database from backup file
 * @param {File} file - Backup JSON file
 * @returns {Promise<boolean>} Success status
 */
async function restoreDatabase(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const content = e.target.result;
                const backupData = JSON.parse(content);
                
                // Validate backup structure
                if (!backupData.players || !backupData.version) {
                    throw new Error('Nieprawidłowy format pliku kopii zapasowej');
                }
                
                // Confirm restore
                if (confirm(`Przywrócić bazę danych z ${backupData.backupDate}?\n\nTo nadpisze obecne dane!`)) {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(backupData));
                    resolve(true);
                } else {
                    resolve(false);
                }
                
            } catch (error) {
                reject(error);
            }
        };
        
        reader.onerror = () => {
            reject(new Error('Błąd odczytu pliku'));
        };
        
        reader.readAsText(file);
    });
}

// Initialize database on script load
initDatabase();

console.log('Data Manager initialized:', getDatabaseStats());
