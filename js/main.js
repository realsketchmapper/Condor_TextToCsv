/**
 * Main Application Module
 * Handles UI interactions and coordinates between modules
 */

class SurveyDataApp {
    constructor() {
        this.initializeElements();
        this.bindEvents();
    }

    /**
     * Initialize DOM elements
     */
    initializeElements() {
        this.fileInput = document.getElementById('fileInput');
        this.processBtn = document.getElementById('processBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.downloadShpBtn = document.getElementById('downloadShpBtn');
        this.uploadArea = document.querySelector('.upload-area');
        this.results = document.getElementById('results');
        this.messages = document.getElementById('messages');
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Drag and drop functionality
        this.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadArea.classList.add('dragover');
        });
        
        this.uploadArea.addEventListener('dragleave', () => {
            this.uploadArea.classList.remove('dragover');
        });
        
        this.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.fileInput.files = files;
                this.handleFileSelect();
            }
        });
        
        // File input and button events
        this.fileInput.addEventListener('change', () => this.handleFileSelect());
        this.processBtn.addEventListener('click', () => this.processData());
        this.downloadBtn.addEventListener('click', () => this.downloadCSV());
        this.downloadShpBtn.addEventListener('click', () => this.downloadShapefile());
    }

    /**
     * Handle file selection
     */
    handleFileSelect() {
        const file = this.fileInput.files[0];
        if (file) {
            this.showMessage(`📁 File selected: ${file.name}`, 'success');
            this.processBtn.disabled = false;
        }
    }

    /**
     * Show message to user
     * @param {string} message - Message text
     * @param {string} type - Message type (success, error, info)
     */
    showMessage(message, type = 'info') {
        const messageDiv = document.createElement('div');
        messageDiv.className = type;
        messageDiv.textContent = message;
        this.messages.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }

    /**
     * Process the uploaded file
     */
    async processData() {
        const file = this.fileInput.files[0];
        if (!file) return;
        
        try {
            this.showMessage('🔄 Processing file...', 'info');
            
            const text = await file.text();
            const parseResult = surveyDataParser.processData(text);
            
            if (parseResult.points.length === 0) {
                this.showMessage('⚠️ No valid data found in file', 'error');
                return;
            }
            
            // Update shapefile generator with line data
            shapefileGenerator.setSurveyLines(parseResult.lines);
            
            // Show results
            this.displayResults();
            this.downloadBtn.disabled = false;
            this.downloadShpBtn.disabled = false;
            
            this.showMessage(`✅ Successfully processed ${parseResult.points.length} data points into ${parseResult.lines.length} line features`, 'success');
            
        } catch (error) {
            this.showMessage(`❌ Error processing file: ${error.message}`, 'error');
        }
    }

    /**
     * Display processing results
     */
    displayResults() {
        const stats = surveyDataParser.getStatistics();
        if (!stats) return;
        
        const parsedData = surveyDataParser.getParsedData();
        const surveyLines = surveyDataParser.getSurveyLines();
        const csvContent = surveyDataParser.getCSVContent();
        
        // Display statistics
        document.getElementById('stats').innerHTML = `
            <div class="stat-card">
                <div class="stat-number">${stats.totalPoints}</div>
                <div class="stat-label">Total Points</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${stats.totalLines}</div>
                <div class="stat-label">Survey Lines</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${stats.minDepth.toFixed(1)}ft</div>
                <div class="stat-label">Min Depth</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${stats.maxDepth.toFixed(1)}ft</div>
                <div class="stat-label">Max Depth</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${stats.avgDepth.toFixed(1)}ft</div>
                <div class="stat-label">Avg Depth</div>
            </div>
        `;
        
        // Show preview
        const previewLines = csvContent.split('\n').slice(0, 11);
        document.getElementById('preview').innerHTML = `
            <h4>📋 CSV Preview (first 10 rows):</h4>
            <pre>${previewLines.join('\n')}</pre>
            ${parsedData.length > 10 ? `<p><em>... and ${parsedData.length - 10} more rows</em></p>` : ''}
            
            <h4>🗺️ Shapefile Lines Preview:</h4>
            <pre>${surveyLines.slice(0, 5).map(line => 
                `${line.name}: ${line.pointCount} points, Avg Depth: ${line.avgDepth.toFixed(2)}ft`
            ).join('\n')}</pre>
            ${surveyLines.length > 5 ? `<p><em>... and ${surveyLines.length - 5} more lines</em></p>` : ''}
        `;
        
        this.results.style.display = 'block';
    }

    /**
     * Download CSV file
     */
    downloadCSV() {
        const csvContent = surveyDataParser.getCSVContent();
        if (!csvContent) return;
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        
        a.href = url;
        a.download = 'survey_data_processed.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        this.showMessage('📥 CSV file downloaded successfully!', 'success');
    }

    /**
     * Download shapefile
     */
    async downloadShapefile() {
        try {
            this.showMessage('🔄 Generating shapefile...', 'info');
            
            const zipBlob = await shapefileGenerator.generateShapefile();
            
            // Download
            const url = window.URL.createObjectURL(zipBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'survey_lines_shapefile.zip';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            const surveyLines = surveyDataParser.getSurveyLines();
            this.showMessage(`🗺️ Shapefile downloaded successfully! Contains ${surveyLines.length} line features with averaged depths.`, 'success');
            
        } catch (error) {
            this.showMessage(`❌ Error creating shapefile: ${error.message}`, 'error');
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.surveyApp = new SurveyDataApp();
}); 