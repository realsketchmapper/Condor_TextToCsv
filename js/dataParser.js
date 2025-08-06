/**
 * Survey Data Parser Module
 * Handles parsing of survey line data and conversion to CSV format
 */

class SurveyDataParser {
    constructor() {
        this.parsedData = [];
        this.surveyLines = [];
        this.csvContent = '';
    }

    /**
     * Parse survey data from text content
     * @param {string} data - Raw text data from file
     * @returns {Object} Object containing points and lines
     */
    parseSurveyData(data) {
        const results = [];
        const lines = [];
        
        // Split data into sections by NAME
        const sections = data.split(/(?=NAME: )/);
        
        for (let section of sections) {
            if (!section.trim() || !section.includes('NAME:')) continue;
            
            const sectionLines = section.split('\n');
            let name = '';
            let points = [];
            
            // Extract name
            const nameMatch = sectionLines[0].match(/NAME: (.+)/);
            if (nameMatch) {
                name = nameMatch[1].trim();
            }
            
            // Find data lines (lines with coordinates)
            for (let i = 2; i < sectionLines.length; i++) {
                const line = sectionLines[i].trim();
                if (!line) continue;
                
                // Check if line contains coordinate data (should have 5 tab-separated values)
                const parts = line.split('\t').filter(p => p.trim());
                if (parts.length === 5) {
                    const x = parseFloat(parts[0]);
                    const y = parseFloat(parts[1]);
                    const depth = parseFloat(parts[2]); // This is already in meters, negative values
                    
                    if (!isNaN(x) && !isNaN(y) && !isNaN(depth)) {
                        points.push({ x, y, depth });
                    }
                }
            }
            
            // Process points if any exist
            if (points.length > 0) {
                // Calculate average depth for the line
                const avgDepthMeters = points.reduce((sum, p) => sum + Math.abs(p.depth), 0) / points.length;
                const avgDepthFeet = avgDepthMeters * 3.28084;
                
                // Create line feature for shapefile
                lines.push({
                    name: name,
                    points: points.map(p => ({ x: p.x, y: p.y })),
                    avgDepth: avgDepthFeet,
                    pointCount: points.length
                });
                
                // Process individual points for CSV
                for (let i = 0; i < points.length; i++) {
                    const point = points[i];
                    
                    // Convert depth from meters to feet (absolute value)
                    const zFeet = Math.abs(point.depth) * 3.28084;
                    
                    // Convert to inches for Fcode
                    const zInches = Math.round(zFeet * 12);
                    
                    // Determine Fcode based on position
                    let fcode;
                    if (i === 0) {
                        // First point
                        fcode = `UNK B ${zInches}`;
                    } else if (i === points.length - 1) {
                        // Last point
                        fcode = `UNK E ${zInches}`;
                    } else {
                        // Middle points
                        fcode = `UNK ${zInches}`;
                    }
                    
                    results.push({
                        Name: name,
                        X: point.x,
                        Y: point.y,
                        Z: zFeet,
                        Fcode: fcode
                    });
                }
            }
        }
        
        return { points: results, lines: lines };
    }

    /**
     * Convert parsed data to CSV format
     * @param {Array} data - Array of parsed data objects
     * @returns {string} CSV content
     */
    convertToCSV(data) {
        const headers = ['Name', 'X', 'Y', 'Z', 'Fcode'];
        const csvRows = [headers.join(',')];
        
        for (const row of data) {
            const values = [
                `"${row.Name}"`,
                row.X.toFixed(3),
                row.Y.toFixed(3),
                row.Z.toFixed(3),
                `"${row.Fcode}"`
            ];
            csvRows.push(values.join(','));
        }
        
        return csvRows.join('\n');
    }

    /**
     * Process file data and update internal state
     * @param {string} text - File content as text
     * @returns {Object} Processing result with points and lines
     */
    processData(text) {
        const parseResult = this.parseSurveyData(text);
        this.parsedData = parseResult.points;
        this.surveyLines = parseResult.lines;
        this.csvContent = this.convertToCSV(this.parsedData);
        
        return parseResult;
    }

    /**
     * Get current parsed data
     * @returns {Array} Parsed data points
     */
    getParsedData() {
        return this.parsedData;
    }

    /**
     * Get current survey lines
     * @returns {Array} Survey line features
     */
    getSurveyLines() {
        return this.surveyLines;
    }

    /**
     * Get current CSV content
     * @returns {string} CSV content
     */
    getCSVContent() {
        return this.csvContent;
    }

    /**
     * Calculate statistics from parsed data
     * @returns {Object} Statistics object
     */
    getStatistics() {
        if (this.parsedData.length === 0) {
            return null;
        }

        const uniqueNames = [...new Set(this.parsedData.map(p => p.Name))];
        const totalPoints = this.parsedData.length;
        const totalLines = this.surveyLines.length;
        
        // Calculate depth statistics
        const depths = this.parsedData.map(p => p.Z);
        const minDepth = Math.min(...depths);
        const maxDepth = Math.max(...depths);
        const avgDepth = depths.reduce((a, b) => a + b, 0) / depths.length;
        
        return {
            totalPoints,
            totalLines,
            uniqueNames: uniqueNames.length,
            minDepth,
            maxDepth,
            avgDepth
        };
    }
}

// Create global instance
window.surveyDataParser = new SurveyDataParser(); 