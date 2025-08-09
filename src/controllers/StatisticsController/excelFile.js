const ExcelJS = require('exceljs');
const path = require('path');
const chronics = require('./chronicControllers');
const infectious = require('./infectiousController');
const getExamStats = require('./ExamStatesController');
const writeToExcel = async (req, res) => {
  try {
    (async () => {
  const stats = await getExamStats();
  console.log(stats);
})();

    const { disease: diseasesC ,total:totalc} = await chronics();
    console.log(totalc, await infectious());
       const {totalPatients,
  firstYearStudents,
  completedRdvFirstYear,
  allRdvFirstYear } = await getExamStats();

      const { disease: diseasesI ,total:totalI} = await infectious();
console.log(totalc, "total chronic diseases");
    const filePath = path.join(__dirname, '../../excel_files/uploads/statistics.xlsx'); // adjust path
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);

    const worksheet1 = workbook.getWorksheet("الامراض المزمنة 2023"); // Or name

    diseasesC.forEach((disease, index) => {
      const rowNumber = 10 + index;
      const values = [
    disease.maleCount,
        disease.femaleCount,
        disease.orientedYesCountM,
        disease.orientedYesCountF,
        disease.orientedNoCountM,
        disease.orientedNoCountF,
        
      ];

      values.forEach((val, colIndex) => {
        worksheet1.getCell(rowNumber, 7+ colIndex).value = val; // H=8
      });
    });
   
worksheet1.getCell(35, 8).value = totalc[0].TOTAL_CHRONIC_DISEASES; // Column H = 8
worksheet1.getCell(35, 10).value = totalc[0].TOTAL_PATIENTS_ORIENTED; // Column J = 10
worksheet1.getCell(35, 12).value =totalc[0].TOTAL_PATIENTS_NOT_ORIENTED; // Column L = 12

const worksheet2 = workbook.getWorksheet("الامراض المعدية 2023"); // Or name

    diseasesI.forEach((disease, index) => {
      const rowNumber = 11 + index;
      const values = [
    disease.maleCount,
        disease.femaleCount,
        disease.orientedYesM,
        disease.orientedYesF,
        disease.orientedNoM,
        disease.orientedNoF,
        
      ];

      values.forEach((val, colIndex) => {
        worksheet2.getCell(rowNumber, 11 + colIndex).value = val; // H=8
      });
    });
   worksheet2.getCell(18, 11).value = totalI["0"].TOTAL_INFECTIOUS_DISEASES; // Column H = 8
worksheet2.getCell(18, 13).value = totalI["0"].TOTAL_PATIENTS_ORIENTED; // Column J = 10
worksheet2.getCell(18, 15).value =totalI["0"].TOTAL_PATIENTS_NOT_ORIENTED; // Column L = 12

const worksheet3 = workbook.getWorksheet("الفحوصات الطبية 2023");
 worksheet3.getCell(13, 4).value = totalPatients.total; 
 worksheet3.getCell(11, 4).value = totalPatients.male;
 worksheet3.getCell(11, 5).value = totalPatients.female;
 worksheet3.getCell(11, 6).value = firstYearStudents.male;
 worksheet3.getCell(11, 7).value = firstYearStudents.female;
  worksheet3.getCell(13, 6).value = firstYearStudents.total;
  worksheet3.getCell(11, 13).value = completedRdvFirstYear.female;
  worksheet3.getCell(11, 12).value = completedRdvFirstYear.male;
  worksheet3.getCell(13, 12).value = completedRdvFirstYear.total;
 worksheet3.getCell(11, 11).value = allRdvFirstYear.female;
 worksheet3.getCell(11, 10).value = allRdvFirstYear.male;
 worksheet3.getCell(13, 10).value = allRdvFirstYear.total;
 //nfeirhoheir
 worksheet2.getCell(18, 5).value = totalPatients.total; 
 worksheet2.getCell(11, 5).value = totalPatients.male;
 worksheet2.getCell(11, 6).value = totalPatients.female;
 worksheet2.getCell(11, 7).value = firstYearStudents.male;
 worksheet2.getCell(11, 8).value = firstYearStudents.female;
  worksheet2.getCell(18, 7).value = firstYearStudents.total;
  //ntdijgreo
  worksheet1.getCell(37, 1).value = totalPatients.total; 
 worksheet1.getCell(10, 1).value = totalPatients.male;
 worksheet1.getCell(10, 2).value = totalPatients.female;
 worksheet1.getCell(10, 3).value = firstYearStudents.male;
 worksheet1.getCell(10, 4).value = firstYearStudents.female;
  worksheet1.getCell(37, 3).value = firstYearStudents.total;

    const filledPath = path.join(__dirname, '../../excel_files/uploads/filled_statistics.xlsx');
    await workbook.xlsx.writeFile(filledPath);

 res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=exam-stats.xlsx');

    // Write file to response
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Error writing Excel:', error);
    res.status(500).json({ message: 'Excel file not treated.', error: error.message });
  }
};

module.exports = { writeToExcel };

