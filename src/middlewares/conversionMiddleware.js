const moment = require("moment");

const typeConversionMiddleware = (req, res, next) => {
    try {
        const convertTypes = (data) => {
            if (!data || typeof data !== "object") return data;

            let convertedData = { ...data };
            let errors = [];

            for (const key in convertedData) {
                if (convertedData.hasOwnProperty(key)) {
                    let value = convertedData[key];

                    // Convert Matricule (or any BigInt field)
                    if (key.toLowerCase().includes("matricule") && typeof value === "string") {
                        try {
                            convertedData[key] = BigInt(value);
                        } catch (error) {
                            errors.push(`Invalid BigInt format for ${key}.`);
                        }
                    }

                    // Convert Dates (Handles Multiple Formats)
                    if (key.toLowerCase().includes("date")) {
                        let parsedDate = moment(value, ["YYYY-MM-DD", "DD/MM/YYYY", "MM/DD/YYYY"], true);
                        if (parsedDate.isValid()) {
                            convertedData[key] = parsedDate.toDate(); // Convert to JavaScript Date Object
                        } else {
                            errors.push(`Invalid date format for ${key}. Use YYYY-MM-DD or DD/MM/YYYY.`);
                        }
                    }

                    // Convert Integers (Years of Experience, Year of Study, etc.)
                    if (
                        key.toLowerCase().includes("year") ||
                        key.toLowerCase().includes("experience")
                    ) {
                        let parsedInt = parseInt(value, 10);
                        if (!isNaN(parsedInt)) {
                            convertedData[key] = parsedInt;
                        } else {
                            errors.push(`${key} must be an integer.`);
                        }
                    }
                }
            }

            return { convertedData, errors };
        };

        let { convertedData: bodyData, errors: bodyErrors } = convertTypes(req.body);
        let { convertedData: queryData, errors: queryErrors } = convertTypes(req.query);
        let { convertedData: paramsData, errors: paramsErrors } = convertTypes(req.params);

        // Merge errors
        let allErrors = [...bodyErrors, ...queryErrors, ...paramsErrors];

        if (allErrors.length > 0) {
            return res.status(400).json({ success: false, message: "Validation errors", errors: allErrors });
        }

        req.body = bodyData;
        req.query = queryData;
        req.params = paramsData;

        next();
    } catch (error) {
        console.error("Error in type conversion middleware:", error.message);
        res.status(500).json({ success: false, message: "Internal server error." });
    }
};

module.exports = typeConversionMiddleware;
