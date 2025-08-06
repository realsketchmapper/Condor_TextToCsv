# 📊 Survey Data Parser

A modern web application for converting survey line data to CSV format with automated F-codes and shapefile export capabilities.

## 🌟 Features

- **File Upload**: Drag & drop or click to upload survey data files
- **Data Processing**: Automatically parses survey line data in NAME, X, Y, DEPTH format
- **F-Code Generation**: Automatically generates F-codes based on point position:
  - `UNK B [inches]` for first point
  - `UNK [inches]` for middle points  
  - `UNK E [inches]` for last point
- **Unit Conversion**: Converts depths from meters to feet (absolute values)
- **CSV Export**: Downloads processed data as CSV with columns: Name, X, Y, Z, Fcode
- **Shapefile Export**: Creates ESRI Shapefile with line geometries and averaged depth attributes
- **Statistics**: Shows processing statistics including point count, line count, and depth ranges
- **Responsive Design**: Works on desktop and mobile devices

## 📁 Project Structure

```
Condor_TxtToShp/
├── index.html              # Main HTML file
├── styles/
│   └── main.css           # Application styles
├── js/
│   ├── dataParser.js      # Survey data parsing logic
│   ├── shapefileGenerator.js # Shapefile creation
│   └── main.js            # Main application logic
├── assets/
│   └── favicon.ico        # Application icon
└── README.md              # This file
```

## 🚀 Usage

1. **Upload File**: Click the upload area or drag & drop a `.txt` file containing survey data
2. **Process Data**: Click "Process Data" to parse and convert the file
3. **View Results**: Review the statistics and preview of processed data
4. **Download**: Choose to download as CSV or Shapefile format

## 📋 Input Format

The application expects survey data in the following format:

```
NAME: Survey_Line_1
	X1	Y1	Depth1	Code1	Description1
	X2	Y2	Depth2	Code2	Description2
	...

NAME: Survey_Line_2
	X1	Y1	Depth1	Code1	Description1
	X2	Y2	Depth2	Code2	Description2
	...
```

Where:
- `NAME:` defines the survey line name
- Coordinates are tab-separated values
- Depth values are in meters (negative values)
- Empty survey lines are automatically skipped

## 📤 Output Formats

### CSV Output
```csv
Name,X,Y,Z,Fcode
"Survey_Line_1",123.456,789.012,5.234,"UNK B 63"
"Survey_Line_1",124.567,790.123,5.345,"UNK 64"
"Survey_Line_1",125.678,791.234,5.456,"UNK E 65"
```

### Shapefile Output
- **Geometry**: Line features connecting survey points
- **Attributes**: 
  - `NAME`: Survey line name
  - `AVG_DEPTH`: Average depth in feet for the line
- **Projection**: WGS84 / UTM zone 17N (configurable)

## 🛠️ Technical Details

- **Frontend**: Vanilla JavaScript with modern ES6+ features
- **Styling**: CSS3 with responsive design and gradient backgrounds
- **File Processing**: Client-side processing using File API
- **Shapefile Generation**: Custom implementation of ESRI Shapefile format
- **Dependencies**: JSZip library for ZIP file creation

## 🌐 Hosting

This application is designed to be hosted on GitHub Pages or any static web server. Simply upload the files to your repository and enable GitHub Pages, or serve the files from any web server.

## 🔧 Customization

### Changing Coordinate System
To modify the coordinate system for shapefile export, edit the `createPrjBuffer()` method in `js/shapefileGenerator.js`:

```javascript
createPrjBuffer() {
    // Replace with your desired projection string
    const prjContent = 'YOUR_PROJECTION_STRING_HERE';
    return new TextEncoder().encode(prjContent);
}
```

### Modifying F-Code Format
To change the F-code generation logic, edit the `parseSurveyData()` method in `js/dataParser.js`.

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

If you encounter any issues or have questions, please open an issue on the GitHub repository. 