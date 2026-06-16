const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Engineering software dataset
const utilizationData = [
  { 
    id: '1', 
    name: 'Abaqus', 
    currentUsers: 142, 
    maxLicenses: 150, 
    previousUtilizationPercent: 90, 
    trueDenials: 5, 
    issuedLast: 1200 
  },
  { 
    id: '2', 
    name: 'Ansys', 
    currentUsers: 80, 
    maxLicenses: 200, 
    previousUtilizationPercent: 35, 
    trueDenials: 0, 
    issuedLast: 4500 
  },
  { 
    id: '3', 
    name: 'AutoCAD', 
    currentUsers: 99, 
    maxLicenses: 100, 
    previousUtilizationPercent: 95, 
    trueDenials: 12, 
    issuedLast: 9999 
  },
  { 
    id: '4', 
    name: 'SolidWorks', 
    currentUsers: 15, 
    maxLicenses: 50, 
    previousUtilizationPercent: 20, 
    trueDenials: 0, 
    issuedLast: 2100 
  }
];

app.get('/api/utilization', (req, res) => {
  res.json(utilizationData);
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
