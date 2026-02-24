/**
 * InBody 270 PDF Parser
 * Prototyp v1.0 - 28.12.2022
 * © Sportpredictor Sp. z o.o.
 * 
 * UWAGA: To jest prototypowa implementacja parsera PDF InBody 270.
 * Parser używa pdf.js do ekstrakcji tekstu i regex do wyodrębnienia wartości.
 * 
 * Dla produkcji: wymaga próbek rzeczywistych PDF-ów InBody 270 do dopasowania wzorców.
 */

// Configure pdf.js worker
if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

/**
 * Parse InBody 270 PDF file
 * @param {File} file - PDF file from input
 * @returns {Promise<Object>} Parsed InBody data
 */
async function parseInBodyPDF(file) {
    try {
        // Read file as ArrayBuffer
        const arrayBuffer = await file.arrayBuffer();
        
        // Load PDF document
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        
        // Extract text from all pages
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + '\n';
        }
        
        console.log('Extracted PDF text:', fullText);
        
        // Parse the extracted text
        const parsedData = parseInBodyText(fullText);
        
        return parsedData;
        
    } catch (error) {
        console.error('PDF parsing error:', error);
        throw new Error('Nie udało się sparsować PDF. Upewnij się, że plik pochodzi z InBody 270.');
    }
}

/**
 * Parse InBody text content using regex patterns
 * @param {string} text - Extracted text from PDF
 * @returns {Object} Parsed data object
 */
function parseInBodyText(text) {
    const data = {};
    
    // Common patterns for InBody 270 reports
    // These patterns may need adjustment based on actual PDF format
    
    const patterns = {
        // Body composition
        bodyMass: /(?:Weight|Body\s*Mass|Waga)[\s:]*(\d+\.?\d*)\s*(?:kg|KG)/i,
        totalBodyWater: /(?:Total\s*Body\s*Water|TBW)[\s:]*(\d+\.?\d*)\s*(?:L|l)/i,
        protein: /(?:Protein|Białko)[\s:]*(\d+\.?\d*)\s*(?:kg|KG)/i,
        minerals: /(?:Minerals?|Minerały)[\s:]*(\d+\.?\d*)\s*(?:kg|KG)/i,
        bodyFatMass: /(?:Body\s*Fat\s*Mass|Masa\s*tłuszczu)[\s:]*(\d+\.?\d*)\s*(?:kg|KG)/i,
        leanBodyMass: /(?:Lean\s*Body\s*Mass|LBM|Beztłuszczowa)[\s:]*(\d+\.?\d*)\s*(?:kg|KG)/i,
        skeletalMuscleMass: /(?:Skeletal\s*Muscle\s*Mass|SMM|Mięśnie\s*szkieletowe)[\s:]*(\d+\.?\d*)\s*(?:kg|KG)/i,
        
        // Metrics
        bmi: /(?:BMI|Body\s*Mass\s*Index)[\s:]*(\d+\.?\d*)/i,
        percentBodyFat: /(?:Percent\s*Body\s*Fat|PBF|%\s*Fat)[\s:]*(\d+\.?\d*)\s*%/i,
        waistHipRatio: /(?:Waist[\s-]*Hip\s*Ratio|WHR)[\s:]*(\d+\.?\d*)/i,
        basalMetabolicRate: /(?:Basal\s*Metabolic\s*Rate|BMR)[\s:]*(\d+)\s*(?:kcal|Cal)/i,
        inbodyScore: /(?:InBody\s*Score)[\s:]*(\d+)/i,
    };
    
    // Extract values using patterns
    for (const [key, pattern] of Object.entries(patterns)) {
        const match = text.match(pattern);
        if (match && match[1]) {
            data[key] = parseFloat(match[1]);
        }
    }
    
    // Try to extract segmental analysis (if available in PDF)
    // This is a simplified version - actual format depends on InBody 270 PDF layout
    data.segmentalLean = extractSegmentalData(text, 'Lean');
    data.segmentalFat = extractSegmentalData(text, 'Fat');
    
    // If we didn't extract any data, provide example/dummy data for testing
    if (Object.keys(data).length === 0) {
        console.warn('No InBody data patterns matched. Using example data for testing.');
        return getExampleInBodyData();
    }
    
    return data;
}

/**
 * Extract segmental analysis data (arms, trunk, legs)
 * @param {string} text - PDF text
 * @param {string} type - 'Lean' or 'Fat'
 * @returns {Object} Segmental data
 */
function extractSegmentalData(text, type) {
    const segmental = {};
    
    // Patterns for segmental analysis
    // InBody typically shows: Right Arm (RA), Left Arm (LA), Trunk (TR), Right Leg (RL), Left Leg (LL)
    const segments = {
        ra: new RegExp(`(?:Right\\s*Arm|RA).*?${type}.*?([\\d.]+)\\s*kg`, 'i'),
        la: new RegExp(`(?:Left\\s*Arm|LA).*?${type}.*?([\\d.]+)\\s*kg`, 'i'),
        tr: new RegExp(`(?:Trunk|TR).*?${type}.*?([\\d.]+)\\s*kg`, 'i'),
        rl: new RegExp(`(?:Right\\s*Leg|RL).*?${type}.*?([\\d.]+)\\s*kg`, 'i'),
        ll: new RegExp(`(?:Left\\s*Leg|LL).*?${type}.*?([\\d.]+)\\s*kg`, 'i')
    };
    
    for (const [key, pattern] of Object.entries(segments)) {
        const match = text.match(pattern);
        if (match && match[1]) {
            segmental[key] = parseFloat(match[1]);
        }
    }
    
    return Object.keys(segmental).length > 0 ? segmental : null;
}

/**
 * Get example InBody data for testing (when PDF parsing fails or for demo)
 * @returns {Object} Example data
 */
function getExampleInBodyData() {
    return {
        bodyMass: 65.2,
        totalBodyWater: 38.5,
        protein: 10.2,
        minerals: 3.8,
        bodyFatMass: 12.7,
        leanBodyMass: 52.5,
        skeletalMuscleMass: 30.1,
        bmi: 21.5,
        percentBodyFat: 19.5,
        waistHipRatio: 0.85,
        basalMetabolicRate: 1520,
        inbodyScore: 78,
        segmentalLean: {
            ra: 2.8,
            la: 2.7,
            tr: 23.4,
            rl: 9.2,
            ll: 9.1
        },
        segmentalFat: {
            ra: 1.2,
            la: 1.1,
            tr: 6.8,
            rl: 2.1,
            ll: 2.0
        }
    };
}

/**
 * Validate InBody data
 * @param {Object} data - Parsed data
 * @returns {boolean} True if data seems valid
 */
function validateInBodyData(data) {
    // Basic validation - check if we have at least some key measurements
    const requiredFields = ['bodyMass', 'bmi'];
    return requiredFields.some(field => data[field] !== undefined && data[field] > 0);
}
