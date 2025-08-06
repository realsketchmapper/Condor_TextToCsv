/**
 * Shapefile Generator Module
 * Handles creation of shapefile components (SHP, DBF, PRJ files)
 */

class ShapefileGenerator {
    constructor() {
        this.surveyLines = [];
    }

    /**
     * Set survey lines data
     * @param {Array} lines - Array of survey line objects
     */
    setSurveyLines(lines) {
        this.surveyLines = lines;
    }

    /**
     * Create SHP file buffer
     * @returns {ArrayBuffer} SHP file buffer
     */
    createShpBuffer() {
        // SHP file header (100 bytes)
        const header = new ArrayBuffer(100);
        const headerView = new DataView(header);
        
        // File code (big endian)
        headerView.setInt32(0, 9994, false);
        
        // Calculate file length in 16-bit words
        let totalRecordLength = 0;
        this.surveyLines.forEach(line => {
            totalRecordLength += 4 + (20 + line.points.length * 16); // Record header + shape content
        });
        const fileLengthWords = (100 + totalRecordLength) / 2;
        headerView.setInt32(24, fileLengthWords, false);
        
        // Version (little endian)
        headerView.setInt32(28, 1000, true);
        
        // Shape type (3 = Polyline, little endian)
        headerView.setInt32(32, 3, true);
        
        // Calculate bounds
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        this.surveyLines.forEach(line => {
            line.points.forEach(point => {
                minX = Math.min(minX, point.x);
                minY = Math.min(minY, point.y);
                maxX = Math.max(maxX, point.x);
                maxY = Math.max(maxY, point.y);
            });
        });
        
        // Bounding box (little endian doubles)
        headerView.setFloat64(36, minX, true);
        headerView.setFloat64(44, minY, true);
        headerView.setFloat64(52, maxX, true);
        headerView.setFloat64(60, maxY, true);
        
        // Create records
        const records = [];
        let recordNumber = 1;
        
        this.surveyLines.forEach(line => {
            // Record header
            const recordHeader = new ArrayBuffer(8);
            const recordHeaderView = new DataView(recordHeader);
            recordHeaderView.setInt32(0, recordNumber++, false); // Record number (big endian)
            
            // Calculate content length in 16-bit words
            const contentLength = (20 + line.points.length * 16) / 2;
            recordHeaderView.setInt32(4, contentLength, false); // Content length (big endian)
            
            // Shape content
            const shapeContent = new ArrayBuffer(20 + line.points.length * 16);
            const shapeView = new DataView(shapeContent);
            
            // Shape type (3 = Polyline)
            shapeView.setInt32(0, 3, true);
            
            // Bounding box for this line
            const lineMinX = Math.min(...line.points.map(p => p.x));
            const lineMinY = Math.min(...line.points.map(p => p.y));
            const lineMaxX = Math.max(...line.points.map(p => p.x));
            const lineMaxY = Math.max(...line.points.map(p => p.y));
            
            shapeView.setFloat64(4, lineMinX, true);
            shapeView.setFloat64(12, lineMinY, true);
            shapeView.setFloat64(20, lineMaxX, true);
            shapeView.setFloat64(28, lineMaxY, true);
            
            // Number of parts (1)
            shapeView.setInt32(36, 1, true);
            
            // Number of points
            shapeView.setInt32(40, line.points.length, true);
            
            // Part start index (0)
            shapeView.setInt32(44, 0, true);
            
            // Points
            let offset = 48;
            line.points.forEach(point => {
                shapeView.setFloat64(offset, point.x, true);
                shapeView.setFloat64(offset + 8, point.y, true);
                offset += 16;
            });
            
            records.push(recordHeader);
            records.push(shapeContent);
        });
        
        // Combine all buffers
        const totalSize = 100 + records.reduce((sum, record) => sum + record.byteLength, 0);
        const shpBuffer = new ArrayBuffer(totalSize);
        const shpView = new Uint8Array(shpBuffer);
        
        // Copy header
        shpView.set(new Uint8Array(header), 0);
        
        // Copy records
        let offset = 100;
        records.forEach(record => {
            shpView.set(new Uint8Array(record), offset);
            offset += record.byteLength;
        });
        
        return shpBuffer;
    }

    /**
     * Create DBF file buffer
     * @returns {ArrayBuffer} DBF file buffer
     */
    createDbfBuffer() {
        const recordCount = this.surveyLines.length;
        const fieldCount = 2; // NAME and AVG_DEPTH
        const headerSize = 32 + fieldCount * 32 + 1; // Header + field descriptors + terminator
        const recordSize = 1 + 50 + 10; // Delete flag + NAME (50 chars) + AVG_DEPTH (10 chars)
        const totalSize = headerSize + recordCount * recordSize + 1; // +1 for EOF marker
        
        const dbfBuffer = new ArrayBuffer(totalSize);
        const dbfView = new DataView(dbfBuffer);
        const dbfBytes = new Uint8Array(dbfBuffer);
        
        // Header
        dbfView.setUint8(0, 0x03); // Version
        
        // Date (YY, MM, DD)
        const now = new Date();
        dbfView.setUint8(1, now.getFullYear() - 1900);
        dbfView.setUint8(2, now.getMonth() + 1);
        dbfView.setUint8(3, now.getDate());
        
        // Number of records
        dbfView.setUint32(4, recordCount, true);
        
        // Header size
        dbfView.setUint16(8, headerSize, true);
        
        // Record size
        dbfView.setUint16(10, recordSize, true);
        
        // Field descriptors
        let offset = 32;
        
        // NAME field
        const nameFieldName = 'NAME';
        for (let i = 0; i < nameFieldName.length; i++) {
            dbfBytes[offset + i] = nameFieldName.charCodeAt(i);
        }
        dbfBytes[offset + 11] = 0x43; // 'C' for Character
        dbfBytes[offset + 16] = 50; // Field length
        offset += 32;
        
        // AVG_DEPTH field
        const depthFieldName = 'AVG_DEPTH';
        for (let i = 0; i < depthFieldName.length; i++) {
            dbfBytes[offset + i] = depthFieldName.charCodeAt(i);
        }
        dbfBytes[offset + 11] = 0x4E; // 'N' for Numeric
        dbfBytes[offset + 16] = 10; // Field length
        dbfBytes[offset + 17] = 3; // Decimal places
        offset += 32;
        
        // Header terminator
        dbfBytes[offset] = 0x0D;
        offset++;
        
        // Records
        this.surveyLines.forEach(line => {
            dbfBytes[offset] = 0x20; // Delete flag (space = not deleted)
            offset++;
            
            // NAME field (50 characters, padded with spaces)
            const nameStr = line.name.substring(0, 50);
            for (let i = 0; i < 50; i++) {
                dbfBytes[offset + i] = i < nameStr.length ? nameStr.charCodeAt(i) : 0x20;
            }
            offset += 50;
            
            // AVG_DEPTH field (10 characters, right-aligned)
            const depthStr = line.avgDepth.toFixed(3).toString();
            const paddedDepth = depthStr.padStart(10, ' ');
            for (let i = 0; i < 10; i++) {
                dbfBytes[offset + i] = paddedDepth.charCodeAt(i);
            }
            offset += 10;
        });
        
        // EOF marker
        dbfBytes[offset] = 0x1A;
        
        return dbfBuffer;
    }

    /**
     * Create PRJ file buffer
     * @returns {Uint8Array} PRJ file buffer
     */
    createPrjBuffer() {
        // WGS84 / UTM projection (modify as needed for your coordinate system)
        const prjContent = 'PROJCS["WGS 84 / UTM zone 17N",GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563,AUTHORITY["EPSG","7030"]],AUTHORITY["EPSG","6326"]],PRIMEM["Greenwich",0,AUTHORITY["EPSG","8901"]],UNIT["degree",0.0174532925199433,AUTHORITY["EPSG","9122"]],AUTHORITY["EPSG","4326"]],PROJECTION["Transverse_Mercator"],PARAMETER["latitude_of_origin",0],PARAMETER["central_meridian",-81],PARAMETER["scale_factor",0.9996],PARAMETER["false_easting",500000],PARAMETER["false_northing",0],UNIT["metre",1,AUTHORITY["EPSG","9001"]],AXIS["Easting",EAST],AXIS["Northing",NORTH],AUTHORITY["EPSG","32617"]]';
        return new TextEncoder().encode(prjContent);
    }

    /**
     * Generate complete shapefile as ZIP
     * @returns {Promise<Blob>} ZIP file blob
     */
    async generateShapefile() {
        if (!this.surveyLines || this.surveyLines.length === 0) {
            throw new Error('No line data available for shapefile export');
        }
        
        // Create shapefile components
        const shpBuffer = this.createShpBuffer();
        const dbfBuffer = this.createDbfBuffer();
        const prjBuffer = this.createPrjBuffer();
        
        // Create ZIP file
        const zip = new JSZip();
        
        zip.file('survey_lines.shp', shpBuffer);
        zip.file('survey_lines.dbf', dbfBuffer);
        zip.file('survey_lines.prj', prjBuffer);
        
        // Generate ZIP
        return await zip.generateAsync({ type: 'blob' });
    }
}

// Create global instance
window.shapefileGenerator = new ShapefileGenerator(); 